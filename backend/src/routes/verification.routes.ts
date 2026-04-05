import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { authenticate } from '../middleware/authenticate';
import { verificationService } from '../services/verification.service';
import { sendSuccess } from '../utils/apiResponse';
import { ApiError } from '../utils/apiError';

export const verificationRouter = Router();

verificationRouter.post('/id/initiate', authenticate, asyncHandler(async (req, res) => {
  if (!req.user) throw ApiError.unauthorized();
  const result = await verificationService.initiateIdVerification(req.user.userId);
  sendSuccess(res, result, 'ID verification session created.');
}));

verificationRouter.post('/id/callback', asyncHandler(async (req, res) => {
  const payload = req.body as Parameters<typeof verificationService.handleIdVerificationCallback>[0];
  await verificationService.handleIdVerificationCallback(payload);
  sendSuccess(res, null, 'Callback processed.');
}));

verificationRouter.post('/background-check/initiate', authenticate, asyncHandler(async (req, res) => {
  if (!req.user) throw ApiError.unauthorized();
  const result = await verificationService.initiateBackgroundCheck(req.user.userId);
  sendSuccess(res, result, 'Background check initiated.');
}));

verificationRouter.post('/background-check/callback', asyncHandler(async (req, res) => {
  const payload = req.body as Parameters<typeof verificationService.handleBackgroundCheckCallback>[0];
  await verificationService.handleBackgroundCheckCallback(payload);
  sendSuccess(res, null, 'Callback processed.');
}));
