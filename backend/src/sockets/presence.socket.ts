import type { Server, Socket } from 'socket.io';

export function registerPresenceSocket(io: Server, socket: Socket): void {
  const userId = socket.data.userId as string;

  // Announce this user is online to all connected clients that care
  // (in production you'd track this in Redis and emit to friends only)
  socket.broadcast.emit('presence:online', { userId, online: true });

  /** Client emits typing indicators */
  socket.on('presence:typing', ({ recipientId, isTyping }: { recipientId: string; isTyping: boolean }) => {
    io.to(`user:${recipientId}`).emit('presence:typing', { from: userId, isTyping });
  });

  socket.on('disconnect', () => {
    socket.broadcast.emit('presence:online', { userId, online: false });
  });
}
