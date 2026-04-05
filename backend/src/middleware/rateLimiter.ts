import rateLimit from 'express-rate-limit';
import { RedisStore } from 'rate-limit-redis';
import { getRedisClient } from '../config/redis';
import { env } from '../config/env';

/** General API rate limiter — 100 req / 15 min per IP */
export const generalLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX_REQUESTS,
  standardHeaders: true,
  legacyHeaders: false,
  store: new RedisStore({
    sendCommand: (...args: string[]) => getRedisClient().call(...args) as Promise<unknown>,
    prefix: 'rl:general:',
  }),
  message: { success: false, message: 'Too many requests, please try again later.' },
});

/**
 * Strict auth rate limiter — 5 attempts / 15 min per IP.
 * Applied to /auth/login, /auth/register, /auth/forgot-password.
 */
export const authLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.AUTH_RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  store: new RedisStore({
    sendCommand: (...args: string[]) => getRedisClient().call(...args) as Promise<unknown>,
    prefix: 'rl:auth:',
  }),
  keyGenerator: (req) => {
    const email = (req.body as { email?: string }).email ?? '';
    return `${req.ip}:${email}`;
  },
  message: {
    success: false,
    message: 'Too many login attempts. Please wait 15 minutes before trying again.',
  },
});
