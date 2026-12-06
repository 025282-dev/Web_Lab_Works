export type LotCategory = 'pets' | 'tech' | 'household' | 'other';
export type FilterCategory = 'all' | LotCategory;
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

export interface LotFormValues {
   title: string;
  category: LotCategory;
  description: string;
  imageUrl: string;
  startingPrice: number;
}