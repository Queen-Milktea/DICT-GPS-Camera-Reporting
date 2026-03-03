import { NextFunction, Request, Response } from 'express';
import { HttpError } from '../utils/httpError';

export function requireRole(...roles: Array<'ADMIN' | 'EMPLOYEE'>) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new HttpError(401, 'Unauthorized', 'UNAUTHORIZED'));
    }

    if (!roles.includes(req.user.role)) {
      return next(new HttpError(403, 'Forbidden', 'FORBIDDEN'));
    }

    next();
  };
}