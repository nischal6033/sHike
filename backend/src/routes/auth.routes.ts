import { Router } from 'express';
import { authController } from '../controllers/auth.controller';
import { asyncHandler } from '../utils/asyncHandler';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/authenticate';
import { authLimiter } from '../middleware/rateLimiter';
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  refreshTokenSchema,
  sendPhoneOtpSchema,
  verifyPhoneOtpSchema,
  twoFactorCodeSchema,
  twoFactorLoginSchema,
} from '../validators/auth.validator';

export const authRouter = Router();

// ─── Registration / login ──────────────────────��──────────────────────────────
authRouter.post('/register', authLimiter, validate(registerSchema), asyncHandler(authController.register));
authRouter.post('/login', authLimiter, validate(loginSchema), asyncHandler(authController.login));
authRouter.post('/logout', authenticate, validate(refreshTokenSchema), asyncHandler(authController.logout));
authRouter.post('/refresh', authenticate, validate(refreshTokenSchema), asyncHandler(authController.refresh));

// ─── Email verification ───────────────────────────────────────────────────────
authRouter.get('/verify-email/:token', asyncHandler(authController.verifyEmail));

// ─── Password reset ───────────────────────────────────────────────────────────
authRouter.post('/forgot-password', authLimiter, validate(forgotPasswordSchema), asyncHandler(authController.forgotPassword));
authRouter.post('/reset-password', validate(resetPasswordSchema), asyncHandler(authController.resetPassword));

// ─── Phone verification ─────────────────────────────────────────────��─────────
authRouter.post('/phone/send-otp', authenticate, validate(sendPhoneOtpSchema), asyncHandler(authController.sendPhoneOtp));
authRouter.post('/phone/verify-otp', authenticate, validate(verifyPhoneOtpSchema), asyncHandler(authController.verifyPhoneOtp));

// ─── 2FA ──────────────────────��───────────────────────────────────────────────
authRouter.post('/2fa/enable', authenticate, asyncHandler(authController.enableTwoFactor));
authRouter.post('/2fa/confirm', authenticate, validate(twoFactorCodeSchema), asyncHandler(authController.confirmTwoFactor));
authRouter.post('/2fa/login', validate(twoFactorLoginSchema), asyncHandler(authController.twoFactorLogin));

// ─── OAuth ──────────────────────────────────────────────────────��─────────────
authRouter.get('/google', authController.googleAuth);
authRouter.get('/google/callback', authController.googleCallback);
authRouter.get('/facebook', authController.facebookAuth);
authRouter.get('/facebook/callback', authController.facebookCallback);
