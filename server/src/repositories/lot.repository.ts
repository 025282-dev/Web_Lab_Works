import type { Lot, LotListQuery } from '../types/lot.js';

export type NewLotData = Omit<Lot, 'id'>;
export type UpdateLotData = Partial<Omit<Lot, 'id'>>;

export interface PaginatedLotsData {
  data: Lot[];
  total: number;
}
export interface ILotRepository {
    findAll(query: LotListQuery): Promise<PaginatedLotsData>;
    findById(id: number): Promise<Lot | null>;
    create(data: NewLotData): Promise<Lot>;
    update(id: number, data: UpdateLotData): Promise<Lot | null>;
    delete(id: number): Promise<boolean>;
}