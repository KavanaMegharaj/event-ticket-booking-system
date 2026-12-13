import { Router } from 'express';
import type Database from 'better-sqlite3';
import { AuthService } from '../services/authService';

export function createAuthRouter(db: Database.Database): Router {
  const router = Router();
  const authService = new AuthService(db);

  router.post('/register', (req, res, next) => {
    try {
      const result = authService.register(req.body ?? {});
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  });

  router.post('/login', (req, res, next) => {
    try {
      const result = authService.login(req.body ?? {});
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  });

  return router;
}
