import { NextFunction, Request, Response } from 'express';
import { HttpError } from '../utils/httpError';
import { ZodError } from 'zod';

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof HttpError) {
    return res.status(err.statusCode).json({
      message: err.message,
      code: err.code,
      details: err.details,
    });
  }

  if ((err as any)?.name === 'MulterError') {
    return res.status(400).json({ message: 'Upload error', code: 'UPLOAD_ERROR' });
  }

  if (err instanceof ZodError) {
    return res.status(400).json({
      message: 'Validation error',
      code: 'VALIDATION_ERROR',
      details: err.flatten(),
    });
  }

  if ((err as Error)?.message?.startsWith('Origin not allowed by CORS:')) {
    return res.status(403).json({
      message: (err as Error).message,
      code: 'CORS_ORIGIN_DENIED',
    });
  }

  return res.status(500).json({ message: 'Internal server error', code: 'INTERNAL_ERROR' });
}
