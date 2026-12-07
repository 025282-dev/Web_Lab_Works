import rateLimit from 'express-rate-limit';
import { error } from 'node:console';

export const rateLimitMiddleware = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, res) => {
        res.status(429).json({
            error: {
                code: 'TOO_MANY_REQUESTS',
                message: 'Too many requests, pleasy tra again later',
            },
        });
    },
});