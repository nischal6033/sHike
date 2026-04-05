import http from 'http';
import { createApp } from './app';
import { connectDatabase } from './config/database';
import { connectRedis } from './config/redis';
import { env } from './config/env';
import { logger } from './config/logger';
import { initSocketServer } from './sockets';
import { scheduleCronJobs } from './services/notification.service';

async function bootstrap(): Promise<void> {
  // Connect to databases first
  await connectDatabase();
  await connectRedis();

  const app = createApp();
  const httpServer = http.createServer(app);

  // Attach Socket.io
  initSocketServer(httpServer);

  // Schedule background jobs
  scheduleCronJobs();

  httpServer.listen(env.PORT, () => {
    logger.info(`🥾 Hiking Buddy server running on port ${env.PORT} [${env.NODE_ENV}]`);
  });

  // Graceful shutdown
  const shutdown = async (signal: string) => {
    logger.info(`${signal} received, shutting down gracefully`);
    httpServer.close(async () => {
      const { disconnectDatabase } = await import('./config/database');
      const { disconnectRedis } = await import('./config/redis');
      await disconnectDatabase();
      await disconnectRedis();
      logger.info('Server shut down');
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

bootstrap().catch((err) => {
  logger.error({ err }, 'Failed to start server');
  process.exit(1);
});
