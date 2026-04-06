import type { HikeStatus, VerificationLevel } from '../types/hike.types';

export const HIKE_STATUSES: HikeStatus[] = [
  'open',
  'full',
  'cancelled',
  'completed',
];

export const VERIFICATION_LEVELS: VerificationLevel[] = [
  'none',
  'email',
  'phone',
  'id',
];

export const VERIFICATION_LEVEL_RANK: Record<VerificationLevel, number> = {
  none: 0,
  email: 1,
  phone: 2,
  id: 3,
};

export const MAX_GROUP_SIZE = 50;
export const MIN_GROUP_SIZE = 2;
export const DEFAULT_SEARCH_RADIUS_KM = 50;
export const MAX_SEARCH_RADIUS_KM = 500;
