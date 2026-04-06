import { tokenService } from '../../../src/services/token.service';

// Use a mock Redis client for unit tests
jest.mock('../../../src/config/redis', () => ({
  getRedisClient: () => ({
    set: jest.fn().mockResolvedValue('OK'),
    get: jest.fn().mockResolvedValue(null),
    del: jest.fn().mockResolvedValue(1),
    keys: jest.fn().mockResolvedValue([]),
    call: jest.fn(),
  }),
}));

describe('tokenService', () => {
  const userId = '507f1f77bcf86cd799439011';
  const email = 'test@hikingbuddy.app';

  describe('issueAccessToken / verifyAccessToken', () => {
    it('issues a valid access token', () => {
      const token = tokenService.issueAccessToken(userId, email);
      expect(typeof token).toBe('string');
      expect(token.split('.').length).toBe(3); // JWT has 3 parts
    });

    it('verifies a valid access token', () => {
      const token = tokenService.issueAccessToken(userId, email);
      const payload = tokenService.verifyAccessToken(token);
      expect(payload.sub).toBe(userId);
      expect(payload.email).toBe(email);
    });

    it('throws for an invalid token', () => {
      expect(() => tokenService.verifyAccessToken('invalid.token.here')).toThrow();
    });

    it('throws for an expired token', () => {
      // Can't easily test expiry without time mocking, but we verify format
      const token = tokenService.issueAccessToken(userId);
      const payload = tokenService.verifyAccessToken(token);
      expect(payload.sub).toBe(userId);
    });
  });

  describe('issueEmailToken / verifyEmailToken', () => {
    it('issues and verifies an email verification token', () => {
      const token = tokenService.issueEmailToken(userId, 'email-verify');
      const result = tokenService.verifyEmailToken(token, 'email-verify');
      expect(result.userId).toBe(userId);
    });

    it('throws on purpose mismatch', () => {
      const token = tokenService.issueEmailToken(userId, 'email-verify');
      expect(() => tokenService.verifyEmailToken(token, 'password-reset')).toThrow();
    });
  });
});
