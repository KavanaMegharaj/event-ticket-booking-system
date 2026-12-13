import { Router } from 'express';
import type Database from 'better-sqlite3';
import { AppError } from '../errors/AppError';
import { authenticate, requireAdmin } from '../middleware/authMiddleware';
import { BookingService } from '../services/bookingService';
import { EventService } from '../services/eventService';
import type { AuthenticatedRequest } from '../types';

export function createEventRouter(db: Database.Database): Router {
  const router = Router();
  const eventService = new EventService(db);
  const bookingService = new BookingService(db);

  router.use(authenticate);

  router.get('/stats', requireAdmin, (_req, res, next) => {
    try {
      const stats = eventService.getStats();
      res.json({ stats });
    } catch (err) {
      next(err);
    }
  });

  router.get('/search', (req, res, next) => {
    try {
      const events = eventService.searchEvents({
        name: typeof req.query.name === 'string' ? req.query.name : undefined,
        venue: typeof req.query.venue === 'string' ? req.query.venue : undefined,
        category: typeof req.query.category === 'string' ? req.query.category : undefined,
        startDate: typeof req.query.startDate === 'string' ? req.query.startDate : undefined,
        endDate: typeof req.query.endDate === 'string' ? req.query.endDate : undefined,
        minPrice: typeof req.query.minPrice === 'string' ? req.query.minPrice : undefined,
        maxPrice: typeof req.query.maxPrice === 'string' ? req.query.maxPrice : undefined,
        q: typeof req.query.q === 'string' ? req.query.q : undefined,
        includePast: req.query.includePast === 'true',
        sortBy: typeof req.query.sortBy === 'string' ? req.query.sortBy : undefined,
      });
      res.json({ events });
    } catch (err) {
      next(err);
    }
  });

  router.get('/', (req, res, next) => {
    try {
      const includePast = req.query.includePast === 'true';
      const sortBy = typeof req.query.sortBy === 'string' ? req.query.sortBy : undefined;
      const events = eventService.listUpcoming(includePast, sortBy);
      res.json({ events });
    } catch (err) {
      next(err);
    }
  });

  router.post('/', requireAdmin, (req, res, next) => {
    try {
      const event = eventService.createEvent(req.body ?? {});
      res.status(201).json({ event });
    } catch (err) {
      next(err);
    }
  });

  router.put('/:id', requireAdmin, (req, res, next) => {
    try {
      const event = eventService.updateEvent(String(req.params.id), req.body ?? {});
      res.json({ event });
    } catch (err) {
      next(err);
    }
  });

  router.delete('/:id', requireAdmin, (req, res, next) => {
    try {
      eventService.deleteEvent(String(req.params.id));
      res.json({ message: 'Event deleted successfully.' });
    } catch (err) {
      next(err);
    }
  });

  router.post('/:id/book', (req: AuthenticatedRequest, res, next) => {
    try {
      if (!req.user) {
        throw new AppError(401, 'Authentication required.');
      }
      const result = bookingService.bookTickets(
        req.user.sub,
        String(req.params.id),
        req.body?.tickets
      );
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  });

  router.post('/:id/add-seats', requireAdmin, (req, res, next) => {
    try {
      const event = bookingService.addSeats(String(req.params.id), req.body?.seats);
      res.json({ event });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
