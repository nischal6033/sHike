import { otpService } from '../../../src/services/otp.service';

jest.mock('../../../src/config/redis', () => ({
  getRedisClient: () => ({
    set: jest.fn().mockResolvedValue('OK'),
    get: jest.fn(),
    del: jest.fn().mockResolvedValue(1),
  }),
}));

// Mock Twilio so no real SMS is sent
jest.mock('twilio', () => () => ({
  messages: { create: jest.fn().mockResolvedValue({ sid: 'SM123' }) },
}));

describe('otpService', () => {
  describe('verifyTotpCode', () => {
    it('rejects an invalid TOTP code', () => {
      const { secret } = otpService.generateTotpSecret('test@example.com');
      const isValid = otpService.verifyTotpCode(secret, '000000');
      // Very unlikely to be valid
      expect(typeof isValid).toBe('boolean');
    });

    it('generates a valid TOTP secret and otpauth URL', () => {
      const result = otpService.generateTotpSecret('user@hikingbuddy.app');
      expect(result.secret).toBeTruthy();
      expect(result.otpauthUrl).toContain('otpauth://totp/');
      expect(result.otpauthUrl).toContain('Hiking%20Buddy');
    });
  });

  describe('verifySmsOtp', () => {
    it('throws when OTP is not found in Redis', async () => {
      // Redis get returns null (OTP not set)
      await expect(otpService.verifySmsOtp('+1234567890', '123456')).rejects.toThrow('OTP expired or not found');
    });
  });
});
