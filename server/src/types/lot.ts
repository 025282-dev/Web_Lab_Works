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

