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

  if (isPgError(err)) {
    if (err.code === '23505') {
      res.status(409).json({
        error: {code: 'CONFLICT', message: 'Record already exists'},
      });
      return;
    }
    if (err.code === '23503') {
      res.status(422).json({
        error: { code: 'FOREIGN_KEY_VIOLATION', message: 'Referenced record not found'}
      });
      return;
    }
    if (err.code === '23514') {
      res.status(422).json({
        error: { code: 'CHECK_VIOLATION', message: 'Value violates database constraints' },
      });
      return;
    } 
    if (err.code === '22P02') {
        res.status(400).json({
          error: { code: 'INVALID_INPUT', message: 'Invalid input syntax' },
        });
        return;
    }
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