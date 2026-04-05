import type { GeoPoint } from './user.types';

export type HikeDifficulty = 'easy' | 'moderate' | 'hard' | 'expert';
export type HikeStatus = 'open' | 'full' | 'cancelled' | 'completed';
export type VerificationLevel = 'none' | 'email' | 'phone' | 'id';

export interface IHike {
  _id: string;
  organizerId: string;
  title: string;
  description: string;
  trailName: string;
  location: GeoPoint;
  locationName: string;
  difficulty: HikeDifficulty;
  date: Date;
  duration: number; // minutes
  maxGroupSize: number;
  currentParticipants: number;
  requiredGear: string[];
  photoUrl?: string;
  minReputationScore: number;
  minVerificationLevel: VerificationLevel;
  status: HikeStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface IHikeFilters {
  latitude?: number;
  longitude?: number;
  radiusKm?: number;
  difficulty?: HikeDifficulty;
  dateFrom?: Date;
  dateTo?: Date;
  status?: HikeStatus;
  page?: number;
  limit?: number;
}
