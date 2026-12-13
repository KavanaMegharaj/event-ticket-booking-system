import { Router } from 'express';
import type Database from 'better-sqlite3';
import { authenticate, requireAdmin } from '../middleware/authMiddleware';
import { EventService } from '../services/eventService';

export function createEventRouter(db: Database.Database): Router {
  const router = Router();
  const eventService = new EventService(db);

  router.use(authenticate);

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
      });
      res.json({ events });
    } catch (err) {
      next(err);
    }
  });

  router.get('/', (req, res, next) => {
    try {
      const includePast = req.query.includePast === 'true';
      const events = eventService.listUpcoming(includePast);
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
      const event = eventService.updateEvent(req.params.id, req.body ?? {});
      res.json({ event });
    } catch (err) {
      next(err);
    }
  });

  router.delete('/:id', requireAdmin, (req, res, next) => {
    try {
      eventService.deleteEvent(req.params.id);
      res.json({ message: 'Event deleted successfully.' });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
