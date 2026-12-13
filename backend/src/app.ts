import cors from 'cors';
import express, { type Express } from 'express';
import type Database from 'better-sqlite3';
import { authenticate } from './middleware/authMiddleware';
import { errorHandler } from './middleware/errorHandler';
import { createAuthRouter } from './routes/authRoutes';

export function createApp(db: Database.Database): Express {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.use('/api/auth', createAuthRouter(db));

  // Protected routes placeholder until events router is added
  app.get('/api/events', authenticate, (_req, res) => {
    res.json({ events: [] });
  });

  app.use(errorHandler);
  return app;
}
