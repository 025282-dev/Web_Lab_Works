import type { Lot } from '../types/lot.js';
import type {
  ILotRepository,
  NewLotData,
  UpdateLotData,
} from './lot.repository.js';

const INITIAL_LOTS: Lot[] = [
  {
    id: 1,
    title: 'Руфус',
    category: 'pets',
    description: 'Кіт дефолтний, не винятковий',
    startingPrice: 2.23,
    currentPrice: 2.35,
    imageUrl: 'logo.jpg',
    status: 'active',
  },
  {
    id: 2,
    title: 'Щур-помийний',
    category: 'pets',
    description: 'Щур, неймовірно розумний, знає багато, майже не хворий',
    startingPrice: 5.99,
    currentPrice: 6.5,
    imageUrl: 'logo.jpg',
    status: 'active',
  },
  {
    id: 3,
    title: 'Гоблін',
    category: 'pets',
    description:
      'Гоблін-звичайний, покупка не означає що ви його отримаєте, бо він невловимий, дуже скритний і ставиться до всіх з підозрою',
    startingPrice: 10.99,
    currentPrice: 11.5,
    imageUrl: 'logo.jpg',
    status: 'active',
  },
  {
    id: 4,
    title: 'Майже непрацююча зарядка до ноутбука Dell Latitude E5470',
    category: 'tech',
    description: 'Ремонт дорожчий за нову зарядку',
    imageUrl: 'logo.jpg',
    startingPrice: 15,
    currentPrice: 30,
    status: 'active',
  },
  {
    id: 5,
    title: 'Табуретка',
    category: 'household',
    description: 'Не зручна і не практична',
    imageUrl: 'logo.jpg',
    startingPrice: 10,
    currentPrice: 10,
    status: 'active',
  },
  {
    id: 6,
    title: '1 чіпс',
    category: 'other',
    description: '1 чіпс, виробник, невідомий',
    imageUrl: 'logo.jpg',
    startingPrice: 8,
    currentPrice: 15,
    status: 'closed',
  },
];

export class InMemoryRepository implements ILotRepository{
    private lots: Lot [];
    private nextId: number;

    constructor(initialLots: Lot[] = INITIAL_LOTS) {
    this.lots = initialLots.map((lot) => ({ ...lot }));
    const maxId = this.lots.reduce((max, lot) => Math.max(max, lot.id), 0);
    this.nextId = maxId + 1;
}

async findAll(): Promise<Lot[]> {
    return this.lots.map((lot) => ({...lot}))
}

async findById(id: number): Promise<Lot | null> {
    const lot = this.lots.find((item) => item.id === id);
    return lot ? { ...lot } : null;
  }

  async create(data: NewLotData): Promise<Lot> {
    const newLot: Lot = {
      id: this.nextId++,
      ...data,
    };
    this.lots.push(newLot);
    return { ...newLot };
  }

  async update(id: number, data: UpdateLotData): Promise<Lot | null> {
    const index = this.lots.findIndex((item) => item.id === id);
    if (index === -1) {
      return null;
    }

    const existing = this.lots[index];
    if (!existing) {
      return null;
    }

    const updated: Lot = { ...existing, ...data };
    this.lots[index] = updated;
    return { ...updated };
  }

  async delete(id: number): Promise<boolean> {
    const index = this.lots.findIndex((item) => item.id === id);
    if (index === -1) {
      return false;
    }

    this.lots.splice(index, 1);
    return true;
  }
}