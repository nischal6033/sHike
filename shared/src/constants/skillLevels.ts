import type { SkillLevel } from '../types/user.types';
import type { HikeDifficulty } from '../types/hike.types';

export const SKILL_LEVELS: SkillLevel[] = [
  'beginner',
  'intermediate',
  'advanced',
  'expert',
];

export const HIKE_DIFFICULTIES: HikeDifficulty[] = [
  'easy',
  'moderate',
  'hard',
  'expert',
];

/** Recommended skill level for each hike difficulty */
export const DIFFICULTY_SKILL_MAP: Record<HikeDifficulty, SkillLevel[]> = {
  easy: ['beginner', 'intermediate', 'advanced', 'expert'],
  moderate: ['intermediate', 'advanced', 'expert'],
  hard: ['advanced', 'expert'],
  expert: ['expert'],
};
