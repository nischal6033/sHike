export const INTERESTS = [
  'day-hiking',
  'backpacking',
  'trail-running',
  'mountaineering',
  'rock-climbing',
  'bird-watching',
  'photography',
  'wildlife',
  'wildflowers',
  'waterfalls',
  'camping',
  'snowshoeing',
] as const;

export type Interest = (typeof INTERESTS)[number];

export const OTP_EXPIRY_SECONDS = 600; // 10 minutes
export const OTP_MAX_ATTEMPTS = 3;
export const BCRYPT_ROUNDS = 12;
export const REFRESH_TOKEN_BYTES = 64;
