import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { Strategy as FacebookStrategy } from 'passport-facebook';
import { env } from './env';
import { logger } from './logger';

export function configurePassport(): void {
  // ─── Google OAuth ──────────────────────────────────────────────────────────
  if (env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET) {
    passport.use(
      new GoogleStrategy(
        {
          clientID: env.GOOGLE_CLIENT_ID,
          clientSecret: env.GOOGLE_CLIENT_SECRET,
          callbackURL: env.GOOGLE_CALLBACK_URL ?? '/api/v1/auth/google/callback',
          scope: ['profile', 'email'],
        },
        async (_accessToken, _refreshToken, profile, done) => {
          try {
            // Return raw profile — auth.service.ts handles upsert logic
            done(null, profile);
          } catch (err) {
            done(err as Error);
          }
        },
      ),
    );
    logger.info('Google OAuth strategy configured');
  } else {
    logger.warn('Google OAuth credentials not set — strategy disabled');
  }

  // ─── Facebook OAuth ────────────────────────────────────────────────────────
  if (env.FACEBOOK_APP_ID && env.FACEBOOK_APP_SECRET) {
    passport.use(
      new FacebookStrategy(
        {
          clientID: env.FACEBOOK_APP_ID,
          clientSecret: env.FACEBOOK_APP_SECRET,
          callbackURL:
            env.FACEBOOK_CALLBACK_URL ?? '/api/v1/auth/facebook/callback',
          profileFields: ['id', 'emails', 'name', 'picture'],
        },
        async (_accessToken, _refreshToken, profile, done) => {
          try {
            done(null, profile);
          } catch (err) {
            done(err as Error);
          }
        },
      ),
    );
    logger.info('Facebook OAuth strategy configured');
  } else {
    logger.warn('Facebook OAuth credentials not set — strategy disabled');
  }
}
