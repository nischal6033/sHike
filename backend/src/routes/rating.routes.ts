import { Router } from 'express';
import { ratingController } from '../controllers/rating.controller';
import { asyncHandler } from '../utils/asyncHandler';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/authenticate';
import { ratingSchema } from '../validators/hike.validator';

export const ratingRouter = Router();

ratingRouter.post('/', authenticate, validate(ratingSchema), asyncHandler(ratingController.submitRating));
ratingRouter.get('/users/:userId', asyncHandler(ratingController.getUserRatings));
