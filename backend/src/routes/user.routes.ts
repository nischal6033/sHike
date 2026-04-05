import { Router } from 'express';
import { userController } from '../controllers/user.controller';
import { asyncHandler } from '../utils/asyncHandler';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/authenticate';
import { uploadPhoto } from '../middleware/upload';
import {
  updateProfileSchema,
  publicKeySchema,
  pushTokenSchema,
  emergencyContactSchema,
} from '../validators/user.validator';

export const userRouter = Router();

// Public
userRouter.get('/:id/public-key', asyncHandler(userController.getPublicKey));
userRouter.get('/:id', asyncHandler(userController.getProfile));

// Authenticated
userRouter.put('/me', authenticate, validate(updateProfileSchema), asyncHandler(userController.updateProfile));
userRouter.post('/me/photo', authenticate, uploadPhoto.single('photo'), asyncHandler(userController.uploadPhoto));
userRouter.post('/me/public-key', authenticate, validate(publicKeySchema), asyncHandler(userController.uploadPublicKey));
userRouter.post('/me/push-token', authenticate, validate(pushTokenSchema), asyncHandler(userController.addPushToken));

// Emergency contacts
userRouter.get('/me/emergency-contacts', authenticate, asyncHandler(userController.getEmergencyContacts));
userRouter.post('/me/emergency-contacts', authenticate, validate(emergencyContactSchema), asyncHandler(userController.addEmergencyContact));
userRouter.put('/me/emergency-contacts/:contactId', authenticate, validate(emergencyContactSchema.partial()), asyncHandler(userController.updateEmergencyContact));
userRouter.delete('/me/emergency-contacts/:contactId', authenticate, asyncHandler(userController.deleteEmergencyContact));
