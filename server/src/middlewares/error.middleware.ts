import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../utils/appError.js';

export function errorMiddleware(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: {
        code: err.code,
        message: err.message,
        ...(err.details ? { details: err.details } : {}),
      },
    });
    return;
  }

  if (
    err instanceof SyntaxError &&
    'status' in err &&
    (err as {status?: number}).status === 400
  ) {
    res.status(400).json({
        error: {
            code: 'INVALID_JSON',
            message: 'Malformed JSON in request body',
        },
    });
    return;
  }

function isPgError(err: unknown): err is { code: string} {
  return (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    typeof (err as {code:unknown}).code === 'string'
  );
}

  console.error('Unhandled error:', err);
  res.status(500).json({
    error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Internal server error',
    },
  });
} 