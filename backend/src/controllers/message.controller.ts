import type { Request, Response } from 'express';
import { messageService } from '../services/message.service';
import { sendSuccess, sendCreated } from '../utils/apiResponse';
import { ApiError } from '../utils/apiError';
import { parsePagination } from '../utils/pagination';

export const messageController = {
  async getConversationList(req: Request, res: Response): Promise<void> {
    if (!req.user) throw ApiError.unauthorized();
    const conversations = await messageService.getConversationList(req.user.userId);
    sendSuccess(res, conversations);
  },

  async getConversation(req: Request, res: Response): Promise<void> {
    if (!req.user) throw ApiError.unauthorized();
    const pagination = parsePagination(
      (req.query as Record<string, string>).page,
      (req.query as Record<string, string>).limit,
      100,
    );
    const { messages, total } = await messageService.getConversation(
      req.user.userId,
      req.params.userId,
      pagination,
    );
    sendSuccess(res, messages, 'Messages retrieved.', 200, {
      page: pagination.page,
      limit: pagination.limit,
      total,
      totalPages: Math.ceil(total / pagination.limit),
    });
  },

  async sendMessage(req: Request, res: Response): Promise<void> {
    if (!req.user) throw ApiError.unauthorized();
    const body = req.body as {
      recipientId?: string;
      hikeId?: string;
      encryptedContent: string;
      nonce: string;
      groupEncryptedKeys?: Record<string, string>;
    };
    const message = await messageService.sendMessage({ senderId: req.user.userId, ...body });
    sendCreated(res, message, 'Message sent.');
  },

  async deleteMessage(req: Request, res: Response): Promise<void> {
    if (!req.user) throw ApiError.unauthorized();
    await messageService.deleteMessage(req.params.messageId, req.user.userId);
    sendSuccess(res, null, 'Message deleted.');
  },

  async markRead(req: Request, res: Response): Promise<void> {
    if (!req.user) throw ApiError.unauthorized();
    await messageService.markRead(req.params.senderId, req.user.userId);
    sendSuccess(res, null, 'Messages marked as read.');
  },
};
