import type { Request, Response } from 'express';
import { userService } from '../services/user.service';
import { sendSuccess, sendCreated } from '../utils/apiResponse';
import { ApiError } from '../utils/apiError';

export const userController = {
  async getProfile(req: Request, res: Response): Promise<void> {
    const user = await userService.getPublicProfile(req.params.id);
    sendSuccess(res, user);
  },

  async updateProfile(req: Request, res: Response): Promise<void> {
    if (!req.user) throw ApiError.unauthorized();
    const user = await userService.updateProfile(req.user.userId, req.body as Parameters<typeof userService.updateProfile>[1]);
    sendSuccess(res, user, 'Profile updated successfully.');
  },

  async uploadPhoto(req: Request, res: Response): Promise<void> {
    if (!req.user) throw ApiError.unauthorized();
    if (!req.file) throw ApiError.badRequest('No photo file provided.');
    const url = await userService.uploadProfilePhoto(req.user.userId, req.file.buffer, req.file.mimetype);
    sendSuccess(res, { profilePhoto: url }, 'Profile photo updated.');
  },

  async uploadPublicKey(req: Request, res: Response): Promise<void> {
    if (!req.user) throw ApiError.unauthorized();
    const { publicKey } = req.body as { publicKey: string };
    await userService.uploadPublicKey(req.user.userId, publicKey);
    sendSuccess(res, null, 'Public key updated.');
  },

  async getPublicKey(req: Request, res: Response): Promise<void> {
    const publicKey = await userService.getPublicKey(req.params.id);
    sendSuccess(res, { publicKey });
  },

  async addPushToken(req: Request, res: Response): Promise<void> {
    if (!req.user) throw ApiError.unauthorized();
    const { token } = req.body as { token: string };
    await userService.addPushToken(req.user.userId, token);
    sendSuccess(res, null, 'Push token registered.');
  },

  async getEmergencyContacts(req: Request, res: Response): Promise<void> {
    if (!req.user) throw ApiError.unauthorized();
    const contacts = await userService.getEmergencyContacts(req.user.userId);
    sendSuccess(res, contacts);
  },

  async addEmergencyContact(req: Request, res: Response): Promise<void> {
    if (!req.user) throw ApiError.unauthorized();
    const contact = await userService.addEmergencyContact(req.user.userId, req.body as Parameters<typeof userService.addEmergencyContact>[1]);
    sendCreated(res, contact, 'Emergency contact added.');
  },

  async updateEmergencyContact(req: Request, res: Response): Promise<void> {
    if (!req.user) throw ApiError.unauthorized();
    const contact = await userService.updateEmergencyContact(req.user.userId, req.params.contactId, req.body as Parameters<typeof userService.updateEmergencyContact>[2]);
    sendSuccess(res, contact, 'Emergency contact updated.');
  },

  async deleteEmergencyContact(req: Request, res: Response): Promise<void> {
    if (!req.user) throw ApiError.unauthorized();
    await userService.deleteEmergencyContact(req.user.userId, req.params.contactId);
    sendSuccess(res, null, 'Emergency contact deleted.');
  },
};
