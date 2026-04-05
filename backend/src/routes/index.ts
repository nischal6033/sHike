import { Router } from 'express';
import { authRouter } from './auth.routes';
import { userRouter } from './user.routes';
import { hikeRouter } from './hike.routes';
import { messageRouter } from './message.routes';
import { ratingRouter } from './rating.routes';
import { verificationRouter } from './verification.routes';

export const router = Router();

router.use('/auth', authRouter);
router.use('/users', userRouter);
router.use('/hikes', hikeRouter);
router.use('/messages', messageRouter);
router.use('/ratings', ratingRouter);
router.use('/verification', verificationRouter);
