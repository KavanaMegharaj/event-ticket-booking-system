import { Router } from 'express';
import type Database from 'better-sqlite3';
import { AppError } from '../errors/AppError';
import { authenticate } from '../middleware/authMiddleware';
import { BookingService } from '../services/bookingService';
import type { AuthenticatedRequest } from '../types';

export function createBookingRouter(db: Database.Database): Router {
  const router = Router();
  const bookingService = new BookingService(db);

  router.use(authenticate);

  router.get('/me', (req: AuthenticatedRequest, res, next) => {
    try {
      if (!req.user) {
        throw new AppError(401, 'Authentication required.');
      }
      const bookings = bookingService.getUserBookings(req.user.sub);
      res.json({ bookings });
    } catch (err) {
      next(err);
    }
  });

  router.post('/:id/cancel', (req: AuthenticatedRequest, res, next) => {
    try {
      if (!req.user) {
        throw new AppError(401, 'Authentication required.');
      }
      const result = bookingService.cancelBooking(req.user.sub, String(req.params.id));
      res.json(result);
    } catch (err) {
      next(err);
    }
  });

  return router;
}
