import mongoose from 'mongoose';
import { Message } from '../models/Message.model';
import { User } from '../models/User.model';
import { ApiError } from '../utils/apiError';
import type { PaginationParams } from '../utils/pagination';

export const messageService = {
  /**
   * Store an E2E encrypted message.
   * The server never decrypts — it stores ciphertext + nonce as-is.
   */
  async sendMessage(data: {
    senderId: string;
    recipientId?: string;
    hikeId?: string;
    encryptedContent: string;
    nonce: string;
    groupEncryptedKeys?: Record<string, string>;
  }) {
    if (!data.recipientId && !data.hikeId) {
      throw ApiError.badRequest('Either recipientId or hikeId must be provided.');
    }

    const message = await Message.create({
      senderId: data.senderId,
      recipientId: data.recipientId,
      hikeId: data.hikeId,
      encryptedContent: data.encryptedContent,
      nonce: data.nonce,
      groupEncryptedKeys: data.groupEncryptedKeys,
      timestamp: new Date(),
    });

    return message;
  },

  /** Get conversation between two users (paginated, newest-first) */
  async getConversation(
    userId: string,
    otherUserId: string,
    pagination: PaginationParams,
  ) {
    const userObjId = new mongoose.Types.ObjectId(userId);
    const otherObjId = new mongoose.Types.ObjectId(otherUserId);

    const query = {
      $or: [
        { senderId: userObjId, recipientId: otherObjId },
        { senderId: otherObjId, recipientId: userObjId },
      ],
      deletedBy: { $nin: [userObjId] },
    };

    const [messages, total] = await Promise.all([
      Message.find(query)
        .sort({ timestamp: -1 })
        .skip(pagination.skip)
        .limit(pagination.limit)
        .lean(),
      Message.countDocuments(query),
    ]);

    // Mark unread messages from the other user as read
    await Message.updateMany(
      { senderId: otherObjId, recipientId: userObjId, read: false },
      { $set: { read: true } },
    );

    return { messages: messages.reverse(), total };
  },

  /** Get all conversations for a user (latest message per conversation partner) */
  async getConversationList(userId: string) {
    const userObjId = new mongoose.Types.ObjectId(userId);

    // Aggregate to get latest message per conversation
    const conversations = await Message.aggregate([
      {
        $match: {
          $or: [{ senderId: userObjId }, { recipientId: userObjId }],
          deletedBy: { $nin: [userObjId] },
          hikeId: { $exists: false }, // exclude group messages
        },
      },
      { $sort: { timestamp: -1 } },
      {
        $group: {
          _id: {
            $cond: [
              { $eq: ['$senderId', userObjId] },
              '$recipientId',
              '$senderId',
            ],
          },
          lastMessage: { $first: '$$ROOT' },
          unreadCount: {
            $sum: {
              $cond: [
                { $and: [{ $eq: ['$recipientId', userObjId] }, { $eq: ['$read', false] }] },
                1,
                0,
              ],
            },
          },
        },
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user',
          pipeline: [{ $project: { firstName: 1, lastName: 1, profilePhoto: 1 } }],
        },
      },
      { $unwind: '$user' },
      { $sort: { 'lastMessage.timestamp': -1 } },
    ]);

    return conversations;
  },

  /** Soft-delete a message for the calling user */
  async deleteMessage(messageId: string, userId: string): Promise<void> {
    const message = await Message.findById(messageId);
    if (!message) throw ApiError.notFound('Message not found.');

    const userObjId = new mongoose.Types.ObjectId(userId);
    const isSender = message.senderId.equals(userObjId);
    const isRecipient = message.recipientId?.equals(userObjId);

    if (!isSender && !isRecipient) {
      throw ApiError.forbidden('You cannot delete this message.');
    }

    if (!message.deletedBy.some(id => id.equals(userObjId))) {
      message.deletedBy.push(userObjId);
      await message.save();
    }
  },

  /** Mark messages from a sender as read */
  async markRead(senderId: string, recipientId: string): Promise<void> {
    await Message.updateMany(
      {
        senderId: new mongoose.Types.ObjectId(senderId),
        recipientId: new mongoose.Types.ObjectId(recipientId),
        read: false,
      },
      { $set: { read: true } },
    );
  },
};
