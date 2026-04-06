import { z } from 'zod';

export const updateProfileSchema = z.object({
  firstName: z.string().min(1).max(50).trim().optional(),
  lastName: z.string().min(1).max(50).trim().optional(),
  bio: z.string().max(500).optional(),
  skillLevel: z.enum(['beginner', 'intermediate', 'advanced', 'expert']).optional(),
  interests: z.array(z.string().max(50)).max(20).optional(),
  dateOfBirth: z.string().datetime({ offset: true }).optional(),
  location: z.object({
    latitude: z.number().min(-90).max(90),
    longitude: z.number().min(-180).max(180),
  }).optional(),
});

export const publicKeySchema = z.object({
  publicKey: z.string().min(32).max(64), // base64 Curve25519 public key
});

export const pushTokenSchema = z.object({
  token: z.string().min(1).max(500),
});

export const emergencyContactSchema = z.object({
  name: z.string().min(1).max(100).trim(),
  phone: z.string().regex(/^\+[1-9]\d{7,14}$/, 'Phone must be in E.164 format'),
  relationship: z.string().min(1).max(50).trim(),
});
