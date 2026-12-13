import cors from 'cors';
import express, { type Express } from 'express';
import type Database from 'better-sqlite3';
import { errorHandler } from './middleware/errorHandler';
import { createAuthRouter } from './routes/authRoutes';
import { createBookingRouter } from './routes/bookingRoutes';
import { createEventRouter } from './routes/eventRoutes';

export function createApp(db: Database.Database): Express {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.use('/api/auth', createAuthRouter(db));
  app.use('/api/events', createEventRouter(db));
  app.use('/api/bookings', createBookingRouter(db));

  app.use(errorHandler);
  return app;
}
