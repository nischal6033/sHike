import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import speakeasy from 'speakeasy';
import twilio from 'twilio';
import { getRedisClient } from '../config/redis';
import { env } from '../config/env';
import { logger } from '../config/logger';
import { OTP_EXPIRY_SECONDS, OTP_MAX_ATTEMPTS, BCRYPT_ROUNDS } from '@shike/shared';
import { ApiError } from '../utils/apiError';

const OTP_PREFIX = 'otp';
const OTP_ATTEMPTS_PREFIX = 'otp_attempts';

let twilioClient: ReturnType<typeof twilio> | null = null;
function getTwilioClient() {
  if (!twilioClient && env.TWILIO_ACCOUNT_SID && env.TWILIO_AUTH_TOKEN) {
    twilioClient = twilio(env.TWILIO_ACCOUNT_SID, env.TWILIO_AUTH_TOKEN);
  }
  return twilioClient;
}

export const otpService = {
  /** Generate, hash, store, and send a 6-digit SMS OTP to a phone number */
  async sendSmsOtp(phone: string): Promise<void> {
    const attemptsKey = `${OTP_ATTEMPTS_PREFIX}:${phone}`;
    const attempts = await getRedisClient().get(attemptsKey);
    if (attempts && parseInt(attempts, 10) >= OTP_MAX_ATTEMPTS) {
      throw ApiError.tooManyRequests('Too many OTP requests. Please wait before requesting another.');
    }

    const code = crypto.randomInt(100000, 999999).toString();
    const hashed = await bcrypt.hash(code, BCRYPT_ROUNDS);
    const otpKey = `${OTP_PREFIX}:${phone}`;

    await getRedisClient().set(otpKey, hashed, 'EX', OTP_EXPIRY_SECONDS);
    // Track attempt count with a slightly longer TTL
    await getRedisClient().set(attemptsKey, ((parseInt(attempts ?? '0', 10)) + 1).toString(), 'EX', OTP_EXPIRY_SECONDS * 2);

    const client = getTwilioClient();
    if (client && env.TWILIO_PHONE_NUMBER) {
      try {
        await client.messages.create({
          body: `Your Hiking Buddy verification code is: ${code}. Valid for 10 minutes.`,
          from: env.TWILIO_PHONE_NUMBER,
          to: phone,
        });
        logger.info(`SMS OTP sent to ${phone}`);
      } catch (err) {
        logger.error({ err }, 'Failed to send SMS OTP');
        throw ApiError.internal('Failed to send verification SMS. Please try again.');
      }
    } else {
      // Development fallback — log the code
      logger.warn(`[DEV] OTP for ${phone}: ${code}`);
    }
  },

  /** Verify a submitted SMS OTP code */
  async verifySmsOtp(phone: string, code: string): Promise<void> {
    const otpKey = `${OTP_PREFIX}:${phone}`;
    const stored = await getRedisClient().get(otpKey);
    if (!stored) {
      throw ApiError.badRequest('OTP expired or not found. Please request a new code.');
    }

    const valid = await bcrypt.compare(code, stored);
    if (!valid) {
      throw ApiError.badRequest('Invalid OTP code.');
    }

    // Consume the OTP after successful verification
    await getRedisClient().del(otpKey);
    await getRedisClient().del(`${OTP_ATTEMPTS_PREFIX}:${phone}`);
  },

  /** Generate a TOTP secret for authenticator app setup */
  generateTotpSecret(userEmail: string): { secret: string; otpauthUrl: string; qrDataUrl: string } {
    const generated = speakeasy.generateSecret({
      name: `Hiking Buddy (${userEmail})`,
      issuer: 'Hiking Buddy',
      length: 20,
    });

    return {
      secret: generated.base32,
      otpauthUrl: generated.otpauth_url ?? '',
      qrDataUrl: '', // QR code generation handled client-side via otpauthUrl
    };
  },

  /** Verify a TOTP code from an authenticator app */
  verifyTotpCode(secret: string, token: string): boolean {
    return speakeasy.totp.verify({
      secret,
      encoding: 'base32',
      token,
      window: 1, // Allow 1 time-step tolerance (30s before/after)
    });
  },
};
