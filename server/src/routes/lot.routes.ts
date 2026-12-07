import { Router } from 'express';
import type { LotController } from '../controllers/lot.controller.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  createLotSchema,
  listLotsQuerySchema,
  lotIdParamSchema,
  updateLotSchema,
} from '../schemas/lot.schema.js';

export function createLotRouter(controller: LotController): Router {
    const router = Router();

  router.get('/', validate({ query: listLotsQuerySchema }), controller.getAll);
  router.get('/:id', validate({ params: lotIdParamSchema }), controller.getByID);
  router.post('/', validate({ body: createLotSchema }), controller.create);
  router.patch(
    '/:id',
    validate({ params: lotIdParamSchema, body: updateLotSchema }),
    controller.update
  );
  router.delete(
    '/:id',
    validate({ params: lotIdParamSchema}),
    controller.delete
  );

  return router;
}