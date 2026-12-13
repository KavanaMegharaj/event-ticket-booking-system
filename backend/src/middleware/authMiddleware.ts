import type { NextFunction, Response } from 'express';
import jwt from 'jsonwebtoken';
import { AppError } from '../errors/AppError';
import type { AuthenticatedRequest, JwtPayload } from '../types';

export function getJwtSecret(): string {
  return process.env.JWT_SECRET || 'dev-fallback-jwt-secret-change-in-prod';
}

export function authenticate(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    next(new AppError(401, 'Authentication required. Provide a Bearer token.'));
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    next(new AppError(401, 'Authentication token is missing.'));
    return;
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret()) as JwtPayload;
    req.user = {
      sub: decoded.sub,
      email: decoded.email,
      role: decoded.role,
    };
    next();
  } catch {
    next(new AppError(401, 'Invalid or expired authentication token.'));
  }
}

export function requireAdmin(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): void {
  if (!req.user) {
    next(new AppError(401, 'Authentication required.'));
    return;
  }

  if (req.user.role !== 'admin') {
    next(new AppError(403, 'Admin privileges are required for this action.'));
    return;
  }

  next();
}
