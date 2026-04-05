/**
 * ID Verification and Background Check service stubs.
 *
 * Integration points:
 * - ID Verification: Jumio (https://www.jumio.com/) or IDology
 *   - Jumio SDK: POST /api/v1/netverify/performNetverify
 *   - Webhook receives results at a configured callback URL
 * - Background Checks: Checkr (https://checkr.com/) or Sterling
 *   - POST /v1/candidates + POST /v1/reports (Checkr API)
 *   - Webhooks for status updates
 *
 * Replace the stub implementations below with real API calls once
 * vendor credentials are configured via .env.
 */
import { User } from '../models/User.model';
import { ApiError } from '../utils/apiError';
import { logger } from '../config/logger';

export const verificationService = {
  /** Initiate ID verification — returns a URL or SDK token for the client */
  async initiateIdVerification(userId: string): Promise<{ verificationUrl: string; sessionToken: string }> {
    const user = await User.findById(userId);
    if (!user) throw ApiError.notFound('User not found.');

    // TODO: Replace with real Jumio/IDology API call
    logger.info({ userId }, '[STUB] ID verification initiated');

    return {
      verificationUrl: `https://verify.example.com/session/stub-${userId}`,
      sessionToken: `stub-session-${Date.now()}`,
    };
  },

  /**
   * Handle ID verification webhook callback.
   * Called by the ID verification vendor when verification completes.
   */
  async handleIdVerificationCallback(payload: {
    userId: string;
    status: 'APPROVED_VERIFIED' | 'DENIED_FRAUD' | 'DENIED_UNSUPPORTED_ID' | 'ERROR';
  }): Promise<void> {
    const { userId, status } = payload;
    logger.info({ userId, status }, '[STUB] ID verification callback received');

    if (status === 'APPROVED_VERIFIED') {
      const user = await User.findById(userId);
      if (!user) return;
      user.idVerified = true;
      if (!user.verificationBadges.includes('id_verified')) {
        user.verificationBadges.push('id_verified');
      }
      await user.save();
      logger.info({ userId }, 'ID verification approved');
    }
  },

  /** Initiate a background check */
  async initiateBackgroundCheck(userId: string): Promise<{ checkId: string }> {
    const user = await User.findById(userId);
    if (!user) throw ApiError.notFound('User not found.');
    if (!user.idVerified) {
      throw ApiError.badRequest('ID verification must be completed before a background check.');
    }

    // TODO: Replace with real Checkr/Sterling API call
    logger.info({ userId }, '[STUB] Background check initiated');

    return { checkId: `stub-check-${Date.now()}` };
  },

  /** Handle background check webhook callback */
  async handleBackgroundCheckCallback(payload: {
    userId: string;
    checkId: string;
    status: 'clear' | 'consider' | 'dispute';
  }): Promise<void> {
    const { userId, status } = payload;
    logger.info({ userId, status }, '[STUB] Background check callback');

    if (status === 'clear') {
      const user = await User.findById(userId);
      if (!user) return;
      user.backgroundCheckPassed = true;
      if (!user.verificationBadges.includes('background_checked')) {
        user.verificationBadges.push('background_checked');
      }
      await user.save();
      logger.info({ userId }, 'Background check passed');
    }
  },
};
