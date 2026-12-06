import type { Lot, LotCategory, LotStatus } from '../types/lot';

const CATEGORIES: readonly LotCategory[] = ['pets', 'tech', 'household', 'other'];
const STATUSES: readonly LotStatus[] = ['active', 'closed'];

function isLotCategory(value: unknown): value is LotCategory {
    return typeof value === 'string' && CATEGORIES.includes(value as LotCategory);
}

function isLotStatus(value: unknown): value is LotStatus {
    return typeof value === 'string' && STATUSES.includes(value as LotStatus);
}

function isLot(value: unknown): value is Lot {
    if (typeof value !== 'object' || value === null) return false;
    const itemm = value as Record<string, unknown>;
    return (
        typeof itemm.id === 'number' &&
        typeof itemm.title === 'string' &&
        typeof itemm.description === 'string' &&
        isLotCategory(itemm.category) &&
        isLotStatus(itemm.status) &&
        typeof itemm.imageUrl === 'string' &&
        typeof itemm.startingPrice === 'number' &&
        typeof itemm.currentPrice === 'number'
    );
}

export async function fetchLots(signal?: AbortSignal): Promise<Lot[]> {
 const response = await fetch(`${import.meta.env.BASE_URL}lots.json`, { signal });
 if (!response.ok) {
  throw new Error(`Помилка завантаження лотів: HTTP ${response.status}`);
 }

 const data: unknown = await response.json();
 if (!Array.isArray(data) || !data.every(isLot)) {
    throw new Error('Некоректний формат даних у lots.json');
  }
  return data;
}