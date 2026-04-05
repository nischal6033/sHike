import type { Server, Socket } from 'socket.io';
import { messageService } from '../services/message.service';
import { logger } from '../config/logger';

interface SendMessagePayload {
  recipientId?: string;
  hikeId?: string;
  encryptedContent: string;
  nonce: string;
  groupEncryptedKeys?: Record<string, string>;
}

export function registerMessageSocket(io: Server, socket: Socket): void {
  const senderId = socket.data.userId as string;

  /**
   * Client emits this event to send an E2E encrypted message.
   * Server stores it and forwards to recipient's personal room.
   */
  socket.on('message:send', async (payload: SendMessagePayload, ack?: (result: unknown) => void) => {
    try {
      if (!payload.encryptedContent || !payload.nonce) {
        ack?.({ error: 'encryptedContent and nonce are required' });
        return;
      }
      if (!payload.recipientId && !payload.hikeId) {
        ack?.({ error: 'recipientId or hikeId required' });
        return;
      }

      const message = await messageService.sendMessage({
        senderId,
        ...payload,
      });

      // Acknowledge delivery to sender
      ack?.({ success: true, messageId: message._id.toString() });

      // Deliver to recipient(s)
      if (payload.recipientId) {
        io.to(`user:${payload.recipientId}`).emit('message:receive', {
          ...message.toObject(),
          senderId,
        });
        // Notify delivered
        socket.emit('message:delivered', { messageId: message._id.toString() });
      }

      if (payload.hikeId) {
        // Broadcast to hike group room
        io.to(`hike:${payload.hikeId}`).emit('message:receive', {
          ...message.toObject(),
          senderId,
        });
      }

      logger.debug({ senderId, recipientId: payload.recipientId, hikeId: payload.hikeId }, 'Message delivered via socket');
    } catch (err) {
      logger.error({ err, senderId }, 'Socket message:send error');
      ack?.({ error: 'Failed to send message' });
    }
  });

  /** Client notifies that it has read messages from a specific sender */
  socket.on('message:read', async ({ senderId: fromId }: { senderId: string }) => {
    try {
      await messageService.markRead(fromId, senderId);
      // Notify the original sender that messages were read
      io.to(`user:${fromId}`).emit('message:read_receipt', { by: senderId });
    } catch (err) {
      logger.error({ err }, 'Socket message:read error');
    }
  });

  /** Join a hike group chat room */
  socket.on('hike:join_room', ({ hikeId }: { hikeId: string }) => {
    void socket.join(`hike:${hikeId}`);
    logger.debug({ userId: senderId, hikeId }, 'User joined hike room');
  });

  socket.on('hike:leave_room', ({ hikeId }: { hikeId: string }) => {
    void socket.leave(`hike:${hikeId}`);
  });
}
