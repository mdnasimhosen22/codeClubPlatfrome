import env from './config/env.js';
import { connectDB } from './config/db.js';
import createApp from './app.js';
import logger from './utils/logger.js';
import { startJobs } from './jobs/index.js';

/**
 * Server entrypoint: connect DB, start cron jobs, listen.
 */
async function bootstrap() {
  try {
    await connectDB();
    const app = createApp();

    const server = app.listen(env.port, () => {
      logger.info(`Server running on port ${env.port} (${env.nodeEnv})`);
      logger.info(`API base: ${env.apiPrefix}`);
    });

    startJobs();

    // Graceful shutdown.
    const shutdown = (signal) => {
      logger.info(`${signal} received, shutting down...`);
      server.close(() => process.exit(0));
      setTimeout(() => process.exit(1), 10000).unref();
    };
    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (e) {
    logger.error('Failed to start server', { message: e.message, stack: e.stack });
    process.exit(1);
  }
}

bootstrap();
