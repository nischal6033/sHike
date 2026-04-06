import { z } from 'zod';

export const createHikeSchema = z.object({
  title: z.string().min(3).max(100).trim(),
  description: z.string().min(10).max(2000).trim(),
  trailName: z.string().min(2).max(200).trim(),
  locationName: z.string().min(2).max(200).trim(),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  difficulty: z.enum(['easy', 'moderate', 'hard', 'expert']),
  date: z.string().datetime({ offset: true }),
  duration: z.number().int().min(30).max(10080),
  maxGroupSize: z.number().int().min(2).max(50),
  requiredGear: z.array(z.string().max(100)).max(20).optional(),
  minReputationScore: z.number().min(0).max(5).optional(),
  minVerificationLevel: z.enum(['none', 'email', 'phone', 'id']).optional(),
});

export const updateHikeSchema = createHikeSchema.partial();

export const ratingSchema = z.object({
  ratedUserId: z.string().length(24),
  hikeId: z.string().length(24),
  rating: z.number().int().min(1).max(5),
  review: z.string().max(1000).optional(),
});
