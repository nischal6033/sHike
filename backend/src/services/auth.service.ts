import type { Profile as GoogleProfile } from 'passport-google-oauth20';
import type { Profile as FacebookProfile } from 'passport-facebook';
import { User } from '../models/User.model';
import { tokenService } from './token.service';
import { otpService } from './otp.service';
import { emailService } from './email.service';
import { ApiError } from '../utils/apiError';
import { logger } from '../config/logger';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export const authService = {
  /** Register a new user with email + password */
  async registerWithEmail(
    email: string,
    password: string,
    firstName: string,
    lastName: string,
  ): Promise<{ userId: string }> {
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) throw ApiError.conflict('An account with this email already exists.');

    const user = await User.create({
      email: email.toLowerCase(),
      passwordHash: password, // pre-save hook hashes this
      firstName,
      lastName,
    });

    const verifyToken = tokenService.issueEmailToken(user._id.toString(), 'email-verify');
    await emailService.sendEmailVerification(email, verifyToken, firstName);

    logger.info({ userId: user._id }, 'User registered');
    return { userId: user._id.toString() };
  },

  /** Verify email from the link token */
  async verifyEmail(token: string): Promise<void> {
    let userId: string;
    try {
      ({ userId } = tokenService.verifyEmailToken(token, 'email-verify'));
    } catch {
      throw ApiError.badRequest('Invalid or expired verification link.');
    }

    const user = await User.findById(userId);
    if (!user) throw ApiError.notFound('User not found.');
    if (user.emailVerified) return; // idempotent

    user.emailVerified = true;
    if (!user.verificationBadges.includes('email_verified')) {
      user.verificationBadges.push('email_verified');
    }
    await user.save();
    await emailService.sendWelcome(user.email!, user.firstName);
    logger.info({ userId }, 'Email verified');
  },

  /** Authenticate with email + password, returns tokens (may require 2FA) */
  async loginWithEmail(
    email: string,
    password: string,
  ): Promise<AuthTokens & { requiresTwoFactor: boolean }> {
    const user = await User.findOne({ email: email.toLowerCase() }).select('+twoFactorSecret');
    if (!user) throw ApiError.unauthorized('Invalid email or password.');

    const valid = await user.comparePassword(password);
    if (!valid) throw ApiError.unauthorized('Invalid email or password.');

    if (!user.emailVerified) {
      throw ApiError.forbidden('Please verify your email before logging in.');
    }

    if (user.twoFactorEnabled) {
      // Return a short-lived 2FA challenge token instead of full tokens
      const challengeToken = tokenService.issueEmailToken(user._id.toString(), 'password-reset');
      return { accessToken: challengeToken, refreshToken: '', requiresTwoFactor: true };
    }

    const accessToken = tokenService.issueAccessToken(user._id.toString(), user.email);
    const refreshToken = await tokenService.issueRefreshToken(user._id.toString());
    return { accessToken, refreshToken, requiresTwoFactor: false };
  },

  /** Verify 2FA code after partial login */
  async completeTwoFactorLogin(challengeToken: string, code: string): Promise<AuthTokens> {
    let userId: string;
    try {
      ({ userId } = tokenService.verifyEmailToken(challengeToken, 'password-reset'));
    } catch {
      throw ApiError.unauthorized('Invalid or expired 2FA challenge.');
    }

    const user = await User.findById(userId).select('+twoFactorSecret');
    if (!user || !user.twoFactorEnabled || !user.twoFactorSecret) {
      throw ApiError.badRequest('2FA is not enabled for this account.');
    }

    const valid = otpService.verifyTotpCode(user.twoFactorSecret, code);
    if (!valid) throw ApiError.unauthorized('Invalid 2FA code.');

    const accessToken = tokenService.issueAccessToken(user._id.toString(), user.email);
    const refreshToken = await tokenService.issueRefreshToken(user._id.toString());
    return { accessToken, refreshToken };
  },

  /** Logout: revoke the presented refresh token */
  async logout(refreshToken: string, userId: string): Promise<void> {
    await tokenService.revokeRefreshToken(refreshToken, userId);
  },

  /** Rotate refresh token pair */
  async refreshTokens(presentedRefreshToken: string, userId: string): Promise<AuthTokens> {
    return tokenService.rotateRefreshToken(presentedRefreshToken, userId);
  },

  /** Send password reset link */
  async forgotPassword(email: string): Promise<void> {
    const user = await User.findOne({ email: email.toLowerCase() });
    // Always respond with success to avoid email enumeration
    if (!user || !user.email) return;

    const resetToken = tokenService.issueEmailToken(user._id.toString(), 'password-reset');
    await emailService.sendPasswordReset(user.email, resetToken, user.firstName);
    logger.info({ userId: user._id }, 'Password reset email sent');
  },

  /** Reset password using the reset link token */
  async resetPassword(token: string, newPassword: string): Promise<void> {
    let userId: string;
    try {
      ({ userId } = tokenService.verifyEmailToken(token, 'password-reset'));
    } catch {
      throw ApiError.badRequest('Invalid or expired reset link.');
    }

    const user = await User.findById(userId);
    if (!user) throw ApiError.notFound('User not found.');

    user.passwordHash = newPassword; // pre-save hook hashes
    await user.save();

    // Revoke all existing refresh tokens (security: all sessions logged out)
    await tokenService.revokeAllUserTokens(userId);
    logger.info({ userId }, 'Password reset');
  },

  /** Send phone verification OTP */
  async sendPhoneOtp(phone: string): Promise<void> {
    await otpService.sendSmsOtp(phone);
  },

  /** Verify phone OTP and mark phone as verified */
  async verifyPhone(userId: string, phone: string, code: string): Promise<void> {
    await otpService.verifySmsOtp(phone, code);

    const user = await User.findById(userId);
    if (!user) throw ApiError.notFound('User not found.');

    // Check phone not already used by another user
    const phoneInUse = await User.findOne({ phone, _id: { $ne: userId } });
    if (phoneInUse) throw ApiError.conflict('This phone number is already associated with another account.');

    user.phone = phone;
    user.phoneVerified = true;
    if (!user.verificationBadges.includes('phone_verified')) {
      user.verificationBadges.push('phone_verified');
    }
    await user.save();
    logger.info({ userId }, 'Phone verified');
  },

  /** Enable TOTP 2FA — returns secret + QR URL for authenticator app setup */
  async enableTwoFactor(userId: string): Promise<{ otpauthUrl: string }> {
    const user = await User.findById(userId);
    if (!user) throw ApiError.notFound('User not found.');
    if (!user.email) throw ApiError.badRequest('Email required to enable 2FA.');

    const { secret, otpauthUrl } = otpService.generateTotpSecret(user.email);

    // Store secret (unconfirmed) — confirmed when user calls verifyTwoFactor
    user.twoFactorSecret = secret;
    await user.save();

    return { otpauthUrl };
  },

  /** Confirm TOTP setup — verifies first code, then activates 2FA */
  async confirmTwoFactor(userId: string, code: string): Promise<void> {
    const user = await User.findById(userId).select('+twoFactorSecret');
    if (!user || !user.twoFactorSecret) {
      throw ApiError.badRequest('2FA setup not initiated. Call /2fa/enable first.');
    }

    const valid = otpService.verifyTotpCode(user.twoFactorSecret, code);
    if (!valid) throw ApiError.unauthorized('Invalid 2FA code. Please try again.');

    user.twoFactorEnabled = true;
    await user.save();
    logger.info({ userId }, '2FA enabled');
  },

  /** Handle OAuth login/signup via Google or Facebook */
  async loginWithOAuth(
    profile: GoogleProfile | FacebookProfile,
    provider: 'google' | 'facebook',
  ): Promise<AuthTokens> {
    const emails = profile.emails ?? [];
    const email = emails[0]?.value?.toLowerCase();

    // Try to find existing user by social profile or email
    let user = await User.findOne({
      $or: [
        { 'socialProfiles.provider': provider, 'socialProfiles.providerId': profile.id },
        ...(email ? [{ email }] : []),
      ],
    });

    if (!user) {
      // Create new user from OAuth profile
      const nameObj = (profile as GoogleProfile).name ?? { givenName: '', familyName: '' };
      user = await User.create({
        email,
        firstName: nameObj.givenName ?? profile.displayName ?? 'User',
        lastName: nameObj.familyName ?? '',
        emailVerified: !!email, // trusted email from OAuth provider
        socialProfiles: [{ provider, providerId: profile.id, email }],
        verificationBadges: email ? ['email_verified'] : [],
      });
    } else {
      // Add social profile if not already linked
      const alreadyLinked = user.socialProfiles.some(
        (sp) => sp.provider === provider && sp.providerId === profile.id,
      );
      if (!alreadyLinked) {
        user.socialProfiles.push({ provider, providerId: profile.id, email });
        if (email && !user.emailVerified) {
          user.emailVerified = true;
          if (!user.verificationBadges.includes('email_verified')) {
            user.verificationBadges.push('email_verified');
          }
        }
        await user.save();
      }
    }

    const accessToken = tokenService.issueAccessToken(user._id.toString(), user.email);
    const refreshToken = await tokenService.issueRefreshToken(user._id.toString());
    logger.info({ userId: user._id, provider }, 'OAuth login');
    return { accessToken, refreshToken };
  },
};
