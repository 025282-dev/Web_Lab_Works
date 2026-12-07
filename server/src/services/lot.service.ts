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
    const allLots = await this.repository.findAll();


// фільтри //

const filtered = allLots.filter((lot) => {
    if (query.category && lot.category !== query.category) {
        return false;
    }
    if (query.status && lot.status !== query.status) {
        return false;
    }
    if (query.search) {
        const needle = query.search.toLowerCase();
        const matchesTitle = lot.title.toLowerCase().includes(needle);
        const matchesDesc = lot.description.toLowerCase().includes(needle);
        if (!matchesTitle && !matchesDesc) {
            return false;
        }
    }
    return true;
})

// сортіровка

const direction = query.order === 'desc' ? -1 : 1;
const sorted = [...filtered].sort((a,b) =>  {
    const field = query.sortBy;
    if (field === 'title') {
        return a.title.localeCompare(b.title) * direction;
    }
    return (a[field] - b[field]) * direction;
});

/////////

const total = sorted.length;
const totalPages = Math.ceil(total/query.limit);
const startIndex = (query.page - 1) * query.limit;
const data = sorted.slice(startIndex, startIndex + query.limit);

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
