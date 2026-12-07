import cors from 'cors';
import express from 'express';
import { env } from './config/env.js';
import { LotController } from './controllers/lot.controller.js';
import { errorMiddleware } from './middlewares/error.middleware.js';
import { loggerMiddleware } from './middlewares/logger.middleware.js';
import { notFoundMiddleware } from './middlewares/notFound.middleware.js';
import { rateLimitMiddleware } from './middlewares/rateLimit.middleware.js';
import { InMemoryRepository } from './repositories/inMemoryLot.repository.js';
import { createLotRouter } from './routes/lot.routes.js';
import { LotService } from './services/lot.service.js';

export function createApp() {
  const app = express();

  // щалежності

  const lotRepository = new InMemoryRepository();
  const lotService = new LotService(lotRepository);
  const lotController = new LotController(lotService);
  const lotRouter = createLotRouter(lotController);

  //

  app.use(cors({ origin: env.CORS_ORIGIN}));
  app.use(express.json({ limit: '100kb'}));
  app.use(loggerMiddleware);
  app.use(rateLimitMiddleware);

  // healthcheck

  app.get('/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  //

  app.use('/api/v1/lots', lotRouter);

  app.use(notFoundMiddleware);
  app.use(errorMiddleware);

  return app;
}