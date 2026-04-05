import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { getRedisClient } from '../config/redis';
import { env, jwtKeys } from '../config/env';
import { BCRYPT_ROUNDS } from '@shike/shared';

export interface AccessTokenPayload {
  sub: string;      // userId
  email?: string;
  iat: number;
  exp: number;
}

export interface RefreshTokenRecord {
  tokenId: string;
  userId: string;
  hashedToken: string;
  expiresAt: number;
}

const REFRESH_TOKEN_PREFIX = 'refreshToken';

/**
 * Determine whether we're using RS256 (asymmetric PEM keys) or HS256 (shared secret).
 * Production should always use RS256.
 */
function getAlgorithm(): 'RS256' | 'HS256' {
  return jwtKeys.privateKey.startsWith('-----BEGIN') ? 'RS256' : 'HS256';
}

export const tokenService = {
  /** Issue a short-lived access token (15 min by default) */
  issueAccessToken(userId: string, email?: string): string {
    const algo = getAlgorithm();
    return jwt.sign(
      { sub: userId, email },
      jwtKeys.privateKey,
      {
        algorithm: algo,
        expiresIn: env.JWT_ACCESS_TOKEN_EXPIRY,
        issuer: 'shike',
        audience: 'shike-app',
      },
    );
  },

  /** Verify and decode an access token */
  verifyAccessToken(token: string): AccessTokenPayload {
    const algo = getAlgorithm();
    return jwt.verify(token, jwtKeys.publicKey, {
      algorithms: [algo],
      issuer: 'shike',
      audience: 'shike-app',
    }) as AccessTokenPayload;
  },

  /** Issue a refresh token — stores bcrypt hash in Redis with TTL */
  async issueRefreshToken(userId: string): Promise<string> {
    const tokenId = uuidv4();
    const rawToken = crypto.randomBytes(64).toString('hex');
    const hashedToken = await bcrypt.hash(rawToken, BCRYPT_ROUNDS);

    // TTL in seconds (parse "30d" → 30 * 86400)
    const ttlSeconds = parseDurationToSeconds(env.JWT_REFRESH_TOKEN_EXPIRY);
    const key = `${REFRESH_TOKEN_PREFIX}:${userId}:${tokenId}`;
    await getRedisClient().set(key, hashedToken, 'EX', ttlSeconds);

    // Return opaque token as "tokenId.rawToken" so client can present it
    return `${tokenId}.${rawToken}`;
  },

  /** Rotate a refresh token — verifies, revokes old, issues new */
  async rotateRefreshToken(
    presentedToken: string,
    userId: string,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    const [tokenId, rawToken] = presentedToken.split('.');
    if (!tokenId || !rawToken) throw new Error('Invalid refresh token format');

    const key = `${REFRESH_TOKEN_PREFIX}:${userId}:${tokenId}`;
    const stored = await getRedisClient().get(key);
    if (!stored) throw new Error('Refresh token not found or expired');

    const valid = await bcrypt.compare(rawToken, stored);
    if (!valid) throw new Error('Invalid refresh token');

    // Revoke old token
    await getRedisClient().del(key);

    // Issue new pair
    const accessToken = tokenService.issueAccessToken(userId);
    const refreshToken = await tokenService.issueRefreshToken(userId);
    return { accessToken, refreshToken };
  },

  /** Revoke a specific refresh token */
  async revokeRefreshToken(presentedToken: string, userId: string): Promise<void> {
    const [tokenId] = presentedToken.split('.');
    if (!tokenId) return;
    await getRedisClient().del(`${REFRESH_TOKEN_PREFIX}:${userId}:${tokenId}`);
  },

  /** Revoke ALL refresh tokens for a user (e.g. password reset) */
  async revokeAllUserTokens(userId: string): Promise<void> {
    const pattern = `${REFRESH_TOKEN_PREFIX}:${userId}:*`;
    const keys = await getRedisClient().keys(pattern);
    if (keys.length > 0) await getRedisClient().del(...keys);
  },

  /** Issue a short-lived signed token for email verification or password reset */
  issueEmailToken(
    userId: string,
    purpose: 'email-verify' | 'password-reset',
  ): string {
    const algo = getAlgorithm();
    const expiry =
      purpose === 'email-verify'
        ? env.JWT_EMAIL_VERIFY_EXPIRY
        : env.JWT_PASSWORD_RESET_EXPIRY;

    return jwt.sign(
      { sub: userId, purpose },
      jwtKeys.privateKey,
      { algorithm: algo, expiresIn: expiry, issuer: 'shike' },
    );
  },

  /** Verify an email/password-reset token */
  verifyEmailToken(
    token: string,
    expectedPurpose: 'email-verify' | 'password-reset',
  ): { userId: string } {
    const algo = getAlgorithm();
    const payload = jwt.verify(token, jwtKeys.publicKey, {
      algorithms: [algo],
      issuer: 'shike',
    }) as { sub: string; purpose: string };

    if (payload.purpose !== expectedPurpose) {
      throw new Error('Token purpose mismatch');
    }
    return { userId: payload.sub };
  },
};

/** Parse duration strings like "15m", "24h", "30d" to seconds */
function parseDurationToSeconds(duration: string): number {
  const match = /^(\d+)([smhd])$/.exec(duration);
  if (!match) return 2592000; // fallback 30 days
  const [, num, unit] = match;
  const multipliers: Record<string, number> = { s: 1, m: 60, h: 3600, d: 86400 };
  return parseInt(num, 10) * (multipliers[unit] ?? 86400);
}
