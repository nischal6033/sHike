/**
 * OTP utilities shared between backend services and mobile validation.
 * Actual OTP generation/sending lives in backend/src/services/otp.service.ts.
 */

/** Length of SMS OTP codes */
export const SMS_OTP_LENGTH = 6;

/** Length of TOTP codes (Google Authenticator compatible) */
export const TOTP_CODE_LENGTH = 6;

/** Validate that a string looks like a valid 6-digit OTP */
export function isValidOtpFormat(code: string): boolean {
  return /^\d{6}$/.test(code);
}
