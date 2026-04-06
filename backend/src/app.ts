import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import mongoSanitize from 'express-mongo-sanitize';
import pinoHttp from 'pino-http';
import passport from 'passport';
import { env } from './config/env';
import { logger } from './config/logger';
import { configurePassport } from './config/passport';
import { generalLimiter } from './middleware/rateLimiter';
import { errorHandler } from './middleware/errorHandler';
import { router } from './routes';

export function createApp(): express.Application {
  const app = express();

  // ─── Security headers ────────────────────────────────────────────────────
  app.use(helmet());

  // ─── CORS ────────────────────────────────────────────────────────────────
  const allowedOrigins = env.CORS_ORIGINS.split(',').map((o) => o.trim());
  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
          callback(null, true);
        } else {
          callback(new Error(`CORS: origin ${origin} not allowed`));
        }
      },
      credentials: true,
    }),
  );

  // ─── Body parsing ────────────────────────────────────────────────────────
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));

  // ─── NoSQL injection sanitisation ────────────────────────────────────────
  app.use(mongoSanitize());

  // ─── Request logging ─────────────────────────────────────────────────────
  if (env.NODE_ENV !== 'test') {
    app.use(pinoHttp({ logger }));
  }

  // ─── Passport ────────────────────────────────────────────────────────────
  configurePassport();
  app.use(passport.initialize());

  // ─── Rate limiting ───────────────────────────────────────────────────────
  app.use('/api/', generalLimiter);

  // ─── Health check ────────────────────────────────────────────────────────
  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // ─── API routes ──────────────────────────────────────────────────────────
  app.use('/api/v1', router);

  // ─── Global error handler ────────────────────────────────────────────────
  app.use(errorHandler);

  return app;
}
