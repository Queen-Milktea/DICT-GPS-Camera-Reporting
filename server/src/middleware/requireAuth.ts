import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../services/auth.service';
import { HttpError } from '../utils/httpError';

export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const auth = req.headers.authorization;
  if (!auth?.startsWith('Bearer ')) {
    return next(new HttpError(401, 'Unauthorized', 'UNAUTHORIZED'));
  }

  const token = auth.slice(7);
  try {
    req.user = verifyToken(token);
    next();
  } catch {
    next(new HttpError(401, 'Invalid token', 'INVALID_TOKEN'));
  }
}