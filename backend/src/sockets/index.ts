import type { Server as HttpServer } from 'http';
import { Server } from 'socket.io';
import { createAdapter } from '@socket.io/redis-adapter';
import { getRedisClient } from '../config/redis';
import { tokenService } from '../services/token.service';
import { logger } from '../config/logger';
import { env } from '../config/env';
import { registerMessageSocket } from './message.socket';
import { registerHikeSocket } from './hike.socket';
import { registerPresenceSocket } from './presence.socket';

export let io: Server;

export function initSocketServer(httpServer: HttpServer): Server {
  io = new Server(httpServer, {
    cors: {
      origin: env.CORS_ORIGINS.split(',').map((o) => o.trim()),
      credentials: true,
    },
    transports: ['websocket', 'polling'],
  });

  // ─── Redis adapter for multi-instance scaling ─────────────────────────────
  const pubClient = getRedisClient().duplicate();
  const subClient = getRedisClient().duplicate();
  io.adapter(createAdapter(pubClient, subClient));

  // ─── JWT authentication middleware ────────────────────────────────────────
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token as string | undefined;
    if (!token) {
      next(new Error('Authentication required: provide token in handshake.auth.token'));
      return;
    }

    try {
      const payload = tokenService.verifyAccessToken(token);
      socket.data.userId = payload.sub;
      socket.data.email = payload.email;
      next();
    } catch {
      next(new Error('Invalid or expired token'));
    }
  });

  // ─── Connection handler ───────────────────────────────────────────────────
  io.on('connection', (socket) => {
    const userId = socket.data.userId as string;
    logger.info({ userId, socketId: socket.id }, 'Socket connected');

    // Join a personal room for targeted delivery
    void socket.join(`user:${userId}`);

    registerMessageSocket(io, socket);
    registerHikeSocket(io, socket);
    registerPresenceSocket(io, socket);

    socket.on('disconnect', (reason) => {
      logger.info({ userId, reason }, 'Socket disconnected');
    });
  });

  logger.info('Socket.io server initialised');
  return io;
}
