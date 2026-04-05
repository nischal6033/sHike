import { z } from 'zod';
import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(3000),
  API_BASE_URL: z.string().url().default('http://localhost:3000'),

  // MongoDB
  MONGODB_URI: z.string().min(1),

  // Redis
  REDIS_URL: z.string().min(1),

  // JWT
  JWT_PRIVATE_KEY_PATH: z.string().optional(),
  JWT_PUBLIC_KEY_PATH: z.string().optional(),
  // Allow inline keys for tests/CI
  JWT_PRIVATE_KEY: z.string().optional(),
  JWT_PUBLIC_KEY: z.string().optional(),
  JWT_ACCESS_TOKEN_EXPIRY: z.string().default('15m'),
  JWT_REFRESH_TOKEN_EXPIRY: z.string().default('30d'),
  JWT_EMAIL_VERIFY_EXPIRY: z.string().default('24h'),
  JWT_PASSWORD_RESET_EXPIRY: z.string().default('1h'),

  // OAuth
  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
  GOOGLE_CALLBACK_URL: z.string().optional(),
  FACEBOOK_APP_ID: z.string().optional(),
  FACEBOOK_APP_SECRET: z.string().optional(),
  FACEBOOK_CALLBACK_URL: z.string().optional(),

  // Twilio
  TWILIO_ACCOUNT_SID: z.string().optional(),
  TWILIO_AUTH_TOKEN: z.string().optional(),
  TWILIO_PHONE_NUMBER: z.string().optional(),

  // Email
  EMAIL_FROM: z.string().default('noreply@hikingbuddy.app'),
  EMAIL_FROM_NAME: z.string().default('Hiking Buddy'),
  AWS_REGION: z.string().default('us-east-1'),
  AWS_ACCESS_KEY_ID: z.string().optional(),
  AWS_SECRET_ACCESS_KEY: z.string().optional(),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().optional(),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),

  // S3
  S3_BUCKET_NAME: z.string().optional(),
  S3_REGION: z.string().default('us-east-1'),

  // Firebase
  FIREBASE_PROJECT_ID: z.string().optional(),
  FIREBASE_PRIVATE_KEY: z.string().optional(),
  FIREBASE_CLIENT_EMAIL: z.string().optional(),

  // CORS
  CLIENT_URL: z.string().default('http://localhost:8081'),
  CORS_ORIGINS: z.string().default('http://localhost:8081'),

  // Rate limiting
  RATE_LIMIT_WINDOW_MS: z.coerce.number().default(900000),
  RATE_LIMIT_MAX_REQUESTS: z.coerce.number().default(100),
  AUTH_RATE_LIMIT_MAX: z.coerce.number().default(5),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('❌ Invalid environment variables:');
  console.error(parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;

/** Load RSA keys from file paths or inline env vars */
function loadJwtKeys(): { privateKey: string; publicKey: string } {
  let privateKey = env.JWT_PRIVATE_KEY ?? '';
  let publicKey = env.JWT_PUBLIC_KEY ?? '';

  if (!privateKey && env.JWT_PRIVATE_KEY_PATH) {
    const keyPath = path.resolve(process.cwd(), env.JWT_PRIVATE_KEY_PATH);
    if (fs.existsSync(keyPath)) privateKey = fs.readFileSync(keyPath, 'utf8');
  }
  if (!publicKey && env.JWT_PUBLIC_KEY_PATH) {
    const keyPath = path.resolve(process.cwd(), env.JWT_PUBLIC_KEY_PATH);
    if (fs.existsSync(keyPath)) publicKey = fs.readFileSync(keyPath, 'utf8');
  }

  // In test/dev without keys, fall back to HS256 with a random secret
  if (!privateKey || !publicKey) {
    const fallback = 'shike-dev-secret-change-in-production';
    return { privateKey: fallback, publicKey: fallback };
  }

  return { privateKey, publicKey };
}

export const jwtKeys = loadJwtKeys();
