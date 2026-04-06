import { z } from 'zod';

export const sendMessageSchema = z.object({
  recipientId: z.string().length(24).optional(),
  hikeId: z.string().length(24).optional(),
  encryptedContent: z.string().min(1),
  nonce: z.string().min(1),
  groupEncryptedKeys: z.record(z.string(), z.string()).optional(),
}).refine(data => data.recipientId || data.hikeId, {
  message: 'Either recipientId or hikeId must be provided',
});
