import type { Request, Response } from 'express';
import passport from 'passport';
import type { Profile as GoogleProfile } from 'passport-google-oauth20';
import type { Profile as FacebookProfile } from 'passport-facebook';
import { authService } from '../services/auth.service';
import { sendSuccess, sendCreated } from '../utils/apiResponse';
import { ApiError } from '../utils/apiError';
import { env } from '../config/env';

export const authController = {
  async register(req: Request, res: Response): Promise<void> {
    const { email, password, firstName, lastName } = req.body as {
      email: string; password: string; firstName: string; lastName: string;
    };
    const result = await authService.registerWithEmail(email, password, firstName, lastName);
    sendCreated(res, result, 'Registration successful. Please check your email to verify your account.');
  },

  async login(req: Request, res: Response): Promise<void> {
    const { email, password } = req.body as { email: string; password: string };
    const result = await authService.loginWithEmail(email, password);
    if (result.requiresTwoFactor) {
      sendSuccess(res, { challengeToken: result.accessToken, requiresTwoFactor: true }, '2FA verification required');
      return;
    }
    sendSuccess(res, { accessToken: result.accessToken, refreshToken: result.refreshToken });
  },

  async logout(req: Request, res: Response): Promise<void> {
    const { refreshToken } = req.body as { refreshToken: string };
    if (!req.user) throw ApiError.unauthorized();
    await authService.logout(refreshToken, req.user.userId);
    sendSuccess(res, null, 'Logged out successfully');
  },

  async refresh(req: Request, res: Response): Promise<void> {
    const { refreshToken } = req.body as { refreshToken: string };
    if (!req.user) throw ApiError.unauthorized();
    const tokens = await authService.refreshTokens(refreshToken, req.user.userId);
    sendSuccess(res, tokens);
  },

  async verifyEmail(req: Request, res: Response): Promise<void> {
    const { token } = req.params;
    await authService.verifyEmail(token);
    // Redirect to mobile deep link or show success page
    res.redirect(`${env.CLIENT_URL}/email-verified`);
  },

  async forgotPassword(req: Request, res: Response): Promise<void> {
    const { email } = req.body as { email: string };
    await authService.forgotPassword(email);
    sendSuccess(res, null, 'If an account with that email exists, a reset link has been sent.');
  },

  async resetPassword(req: Request, res: Response): Promise<void> {
    const { token, password } = req.body as { token: string; password: string };
    await authService.resetPassword(token, password);
    sendSuccess(res, null, 'Password reset successfully. Please log in with your new password.');
  },

  async sendPhoneOtp(req: Request, res: Response): Promise<void> {
    const { phone } = req.body as { phone: string };
    await authService.sendPhoneOtp(phone);
    sendSuccess(res, null, 'Verification code sent to your phone.');
  },

  async verifyPhoneOtp(req: Request, res: Response): Promise<void> {
    if (!req.user) throw ApiError.unauthorized();
    const { phone, code } = req.body as { phone: string; code: string };
    await authService.verifyPhone(req.user.userId, phone, code);
    sendSuccess(res, null, 'Phone number verified successfully.');
  },

  async enableTwoFactor(req: Request, res: Response): Promise<void> {
    if (!req.user) throw ApiError.unauthorized();
    const result = await authService.enableTwoFactor(req.user.userId);
    sendSuccess(res, result, 'Scan the QR code with your authenticator app, then confirm with /2fa/confirm');
  },

  async confirmTwoFactor(req: Request, res: Response): Promise<void> {
    if (!req.user) throw ApiError.unauthorized();
    const { code } = req.body as { code: string };
    await authService.confirmTwoFactor(req.user.userId, code);
    sendSuccess(res, null, 'Two-factor authentication enabled successfully.');
  },

  async twoFactorLogin(req: Request, res: Response): Promise<void> {
    const { challengeToken, code } = req.body as { challengeToken: string; code: string };
    const tokens = await authService.completeTwoFactorLogin(challengeToken, code);
    sendSuccess(res, tokens);
  },

  // ─── OAuth callbacks ────────────────��─────────────────────────────────────

  googleAuth(req: Request, res: Response, next: Parameters<typeof passport.authenticate>[2]): void {
    passport.authenticate('google', { session: false })(req, res, next);
  },

  googleCallback(req: Request, res: Response, next: Parameters<typeof passport.authenticate>[2]): void {
    passport.authenticate('google', { session: false }, async (err: Error | null, profile: GoogleProfile) => {
      if (err || !profile) {
        res.redirect(`${env.CLIENT_URL}/auth/error`);
        return;
      }
      try {
        const tokens = await authService.loginWithOAuth(profile, 'google');
        // Deep-link back to mobile app with tokens
        res.redirect(
          `${env.CLIENT_URL}/auth/callback?accessToken=${tokens.accessToken}&refreshToken=${tokens.refreshToken}`,
        );
      } catch (e) {
        next(e);
      }
    })(req, res, next);
  },

  facebookAuth(req: Request, res: Response, next: Parameters<typeof passport.authenticate>[2]): void {
    passport.authenticate('facebook', { session: false, scope: ['email'] })(req, res, next);
  },

  facebookCallback(req: Request, res: Response, next: Parameters<typeof passport.authenticate>[2]): void {
    passport.authenticate('facebook', { session: false }, async (err: Error | null, profile: FacebookProfile) => {
      if (err || !profile) {
        res.redirect(`${env.CLIENT_URL}/auth/error`);
        return;
      }
      try {
        const tokens = await authService.loginWithOAuth(profile, 'facebook');
        res.redirect(
          `${env.CLIENT_URL}/auth/callback?accessToken=${tokens.accessToken}&refreshToken=${tokens.refreshToken}`,
        );
      } catch (e) {
        next(e);
      }
    })(req, res, next);
  },
};
