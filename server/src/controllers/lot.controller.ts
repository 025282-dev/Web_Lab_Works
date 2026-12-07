import type { NextFunction, Request, Response } from 'express';
import type { LotService } from '../services/lot.service.js';
import type { CreateLotDto, LotListQuery, UpdateLotDto } from '../types/lot.js';

interface ValidatedLocals {
  params?: { id: number };
  query?: LotListQuery;
  body?: CreateLotDto | UpdateLotDto;
}

export class LotController {
  private readonly service: LotService;

  constructor(service: LotService) {
    this.service = service;
  }

  getAll = async (
    _req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { query } = res.locals.validated as ValidatedLocals;
      const result = await this.service.getLots(query as LotListQuery);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  };

  getByID = async (
    _req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
        const { params } = res.locals.validated as ValidatedLocals;
        const lot = await this.service.getLotById((params as { id: number}).id);
        res.status(200).json({ data: lot});
    } catch (err) {
        next(err);
    }
  };

  create = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
        const lot = await this.service.createLot(req.body as CreateLotDto);
        res.status(201).location(`/api/v1/lots/${lot.id}`).json({data:lot});
    } catch (err) {
        next(err);
    }
  };

  update = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { params } = res.locals.validated as ValidatedLocals;
      const lot = await this.service.updateLot(
        (params as { id: number }).id,
        req.body as UpdateLotDto
      );
      res.status(200).json({ data: lot });
    } catch (err) {
      next(err);
    }
  };

  delete = async (
    _req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
        const { params } = res.locals.validated as ValidatedLocals;
        await this.service.deleteLot((params as { id: number}).id);
        res.status(204).send();
    } catch (err) {
        next (err);
    }
  };
}  