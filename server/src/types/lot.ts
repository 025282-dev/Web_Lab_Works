export type LotCategory = 'pets' | 'tech' | 'household' | 'other';
export type LotStatus = 'active' | 'closed';

export interface Lot {
  id: number;
  title: string;
  description: string;
  category: LotCategory;
  status: LotStatus;
  imageUrl: string;
  startingPrice: number;
  currentPrice: number;
}

export type CreateLotDto = Pick <
    Lot,
    'title' | 'description' | 'category' | 'imageUrl' | 'startingPrice'
>;

export type  UpdateLotDto = Partial <
    CreateLotDto & Pick<Lot, 'status' | 'currentPrice'>
    >;

export type LotSortField = 'id' | 'title' | 'startingPrice' | 'currentPrice';
export type SortOrder = 'asc' | 'desc';

export interface LotListQuery {
  page: number;
  limit: number;
  category?: LotCategory;
  status?: LotStatus;
  search?: string;
  sortBy: LotSortField;
  order: SortOrder;
}

export interface PaginatedResult<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}


    
