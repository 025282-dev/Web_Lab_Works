import type { NextFunction, Request, Response } from 'express';
import type { z } from 'zod';
import { AppError, type ErrorDetail } from '../utils/appError.js';

interface ValidationSchemas {
  body?: z.ZodType;
  params?: z.ZodType;
  query?: z.ZodType;
}

export function validate(schemas: ValidationSchemas) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const details: ErrorDetail[] = [];
    const validated: Record<string, unknown> = {};

    if (schemas.params) {
      const result = schemas.params.safeParse(req.params);
      if (!result.success) {
        for (const issue of result.error.issues) {
          details.push({
            field: issue.path.join('.') || 'params',
            message: issue.message,
          });
        }
      } else {
        validated.params = result.data;
      }
    }

    if (schemas.query) {
        const result = schemas.query.safeParse(req.query);
        if (!result.success) {
            for (const issue of result.error.issues) {
                details.push({
                    field: issue.path.join('.') || 'query',
                    message: issue.message,
                });
            }
        } else {
            validated.query = result.data;
        }
    }

    if (schemas.body) {
        const result = schemas.body.safeParse(req.body);
        if (!result.success) {
            for (const issue of result.error.issues) {
                details.push({
                    field: issue.path.join('.') || 'body',
                    message: issue.message,
                });
            }
        } else {
            req.body = result.data;
            validated.body = result.data;
        }
    }

    if (details.length > 0) {
        next(new AppError(422, 'VALIDATION_ERROR', 'Validation failed', details));
        return;
    }

    res.locals.validated = validated;
    next();
  };
}