import { Router } from 'express';
import { hikeController } from '../controllers/hike.controller';
import { asyncHandler } from '../utils/asyncHandler';
import { validate } from '../middleware/validate';
import { authenticate, optionalAuthenticate } from '../middleware/authenticate';
import { uploadPhoto } from '../middleware/upload';
import { createHikeSchema, updateHikeSchema } from '../validators/hike.validator';

export const hikeRouter = Router();

// Discovery (public)
hikeRouter.get('/', optionalAuthenticate, asyncHandler(hikeController.discoverHikes));
hikeRouter.get('/:id', optionalAuthenticate, asyncHandler(hikeController.getHike));
hikeRouter.get('/:id/participants', asyncHandler(hikeController.getParticipants));

// Authenticated actions
hikeRouter.post('/', authenticate, validate(createHikeSchema), asyncHandler(hikeController.createHike));
hikeRouter.put('/:id', authenticate, validate(updateHikeSchema), asyncHandler(hikeController.updateHike));
hikeRouter.delete('/:id', authenticate, asyncHandler(hikeController.cancelHike));
hikeRouter.post('/:id/photo', authenticate, uploadPhoto.single('photo'), asyncHandler(hikeController.uploadHikePhoto));

// Participant management
hikeRouter.post('/:id/join', authenticate, asyncHandler(hikeController.joinHike));
hikeRouter.delete('/:id/leave', authenticate, asyncHandler(hikeController.leaveHike));
hikeRouter.put('/:id/participants/:userId/approve', authenticate, asyncHandler(hikeController.approveParticipant));
hikeRouter.put('/:id/participants/:userId/decline', authenticate, asyncHandler(hikeController.declineParticipant));
