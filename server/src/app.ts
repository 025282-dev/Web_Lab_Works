import cors from 'cors';
import express from 'express';
import { env } from './config/env.js';
import { LotController } from './controllers/lot.controller.js';
import { pool } from './db/pool.js';
import { errorMiddleware } from './middlewares/error.middleware.js';
import { loggerMiddleware } from './middlewares/logger.middleware.js';
import { notFoundMiddleware } from './middlewares/notFound.middleware.js';
import { rateLimitMiddleware } from './middlewares/rateLimit.middleware.js';
import { PostgresLotRepository } from './repositories/postgresLot.repository.js';
import { createLotRouter } from './routes/lot.routes.js';
import { LotService } from './services/lot.service.js';

export function createApp() {
  const app = express();
  app.set('trust proxy', 1);

  // щалежності

  const lotRepository = new PostgresLotRepository(pool);  const lotService = new LotService(lotRepository);
  const lotController = new LotController(lotService);
  const lotRouter = createLotRouter(lotController);

  //
  const allowedOrigins = env.CORS_ORIGIN.split(',').map((o) => o.trim());

  app.use(cors({ origin: allowedOrigins }));
  app.use(express.json({ limit: '500kb'}));
  app.use(loggerMiddleware);
  app.use(rateLimitMiddleware);

  // healthcheck

  app.get('/', (_req, res) => {
    res.status(200).json({
      service: 'Web Lab Works Auction API',
      status: 'ok',
      endpoints: {
        health: '/health',
        lots: '/api/v1/lots',
      },
    });
  });

  app.get('/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  //

  app.use('/api/v1/lots', lotRouter);

  app.use(notFoundMiddleware);
  app.use(errorMiddleware);

  return app;
}