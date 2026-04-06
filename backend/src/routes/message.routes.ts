import { Router } from 'express';
import { messageController } from '../controllers/message.controller';
import { asyncHandler } from '../utils/asyncHandler';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/authenticate';
import { sendMessageSchema } from '../validators/message.validator';

export const messageRouter = Router();

messageRouter.get('/conversations', authenticate, asyncHandler(messageController.getConversationList));
messageRouter.get('/conversations/:userId', authenticate, asyncHandler(messageController.getConversation));
messageRouter.post('/', authenticate, validate(sendMessageSchema), asyncHandler(messageController.sendMessage));
messageRouter.delete('/:messageId', authenticate, asyncHandler(messageController.deleteMessage));
messageRouter.put('/read/:senderId', authenticate, asyncHandler(messageController.markRead));
