import type { ILotRepository } from '../repositories/lot.repository.js';
import type {
  CreateLotDto,
  Lot,
  LotListQuery,
  PaginatedResult,
  UpdateLotDto,
} from '../types/lot.js';
import { AppError } from '../utils/appError.js';

export class LotService {
  private readonly repository: ILotRepository;

  constructor(repository: ILotRepository) {
    this.repository = repository;
  }

async getLots(query: LotListQuery): Promise<PaginatedResult<Lot>> {
    const { data, total } = await this.repository.findAll(query);
    const totalPages = Math.ceil(total / query.limit);

    return {
      data,
      meta: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages,
      },
    };
  }

async getLotById(id: number): Promise<Lot> {
    const lot = await this.repository.findById(id);
    if (!lot) {
        throw new AppError(404, 'LOT_NOT_FOUND', `Lot with id ${id} not found`);
    }
    return lot;
}

async createLot(dto: CreateLotDto): Promise<Lot> {
    return this.repository.create({
        ...dto,
        status: 'active',
        currentPrice: dto.startingPrice,
    });
}

async updateLot(id:number, dto: UpdateLotDto): Promise<Lot> {
    const existing = await this.repository.findById(id);
    if (!existing) {
        throw new AppError(404, 'LOT_NOT_FOUND', `Lot with id ${id} not found`);
    }

    const nextStartingPrice = dto.startingPrice ?? existing.startingPrice;
    const nextCurrentPrice = dto.currentPrice ?? existing.currentPrice;

    if (nextCurrentPrice < nextStartingPrice) {
        throw new AppError(422, 'VALIDATION_ERROR', 'Validation failed', [
            {
                field: 'currentPrice',
                message: 'Current price cannot be less than starting price',
            },
        ]);
    }

    const updated = await this.repository.update(id,dto);
    if (!updated) {
        throw new AppError(404, 'LOT_NOT_FOUND', `Lot with id ${id} not found`);

    }
    return updated;
}

async deleteLot(id: number): Promise<void> {
    const deleted = await this.repository.delete(id);
    if (!deleted) {
        throw new AppError(404, 'LOT_NOT_FOUND', `Lot with id ${id} not found`);

    }
  } 
}
