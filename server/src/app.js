import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import mongoSanitize from 'express-mongo-sanitize';
import env from './config/env.js';
import { generalLimiter } from './middleware/rateLimit.js';
import errorHandler, { notFoundHandler } from './middleware/errorHandler.js';
import apiRoutes from './routes/index.js';

/**
 * Express app factory. Kept separate from server.js so tests can create an app
 * without starting a listener.
 */
export function createApp() {
  const app = express();

  // Security headers.
  app.use(helmet());

  // CORS with origin whitelist from env.
  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || env.corsOrigin.includes(origin) || env.isTest) {
          return callback(null, true);
        }
        return callback(new Error('Not allowed by CORS'));
      },
      credentials: true,
    }),
  );

  // Body parsing + cookie parsing (10mb to allow SRS/document uploads).
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));
  app.use(cookieParser());

  // NoSQL injection protection.
  app.use(mongoSanitize());

  // General rate limit for the whole API.
  app.use(env.apiPrefix, generalLimiter);

  // Health check (also under /api/v1/health via router).
  app.get('/', (req, res) => {
    res.json({ success: true, data: { name: 'CodeClub Platform API', docs: `${env.apiPrefix}` } });
  });

  // API routes.
  app.use(env.apiPrefix, apiRoutes);

  // 404 + central error handler.
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

export default createApp;
