import type { Lot, LotCategory, LotFormValues, LotStatus } from '../types/lot';


const API_BASE = (import.meta.env.VITE_API_URL ?? 'http://localhost:3000').replace(/\/$/, '');
const LOTS_URL = `${API_BASE}/api/v1/lots`;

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
    const item = value as Record<string, unknown>;
    return (
        typeof item.id === 'number' &&
        typeof item.title === 'string' &&
        typeof item.description === 'string' &&
        isLotCategory(item.category) &&
        isLotStatus(item.status) &&
        typeof item.imageUrl === 'string' &&
        typeof item.startingPrice === 'number' &&
        typeof item.currentPrice === 'number'
    );
}      

 async function extractErrorMessage(response: Response, fallback: string): Promise<string> {
  try {
    const body: unknown = await response.json();
    if (
      typeof body === 'object' &&
      body !== null &&
      'error' in body &&
      typeof (body as { error?: { message?: unknown } }).error?.message === 'string'
    ) {
      return (body as { error: { message: string } }).error.message;
    }
  } catch {
    // ignore non-JSON error bodies
    }
    return `${fallback} (HTTP ${response.status})`;
    }       
        



export async function fetchLots(signal?: AbortSignal): Promise<Lot[]> {
  const response = await fetch(`${LOTS_URL}?limit=50`, { signal });
  if (!response.ok) {
    throw new Error(await extractErrorMessage(response, 'Помилка завантаження лотів'));
  }

  const json: unknown = await response.json();
  const list =
    typeof json === 'object' && json !== null && 'data' in json
      ? (json as { data: unknown }).data
      : null;

  if (!Array.isArray(list) || !list.every(isLot)) {
    throw new Error('Некоректний формат відповіді від API');
  }
  return list;
}

export async function createLotApi(values: LotFormValues): Promise<Lot> {
    const response = await fetch(LOTS_URL, {
        method: 'POST',
        headers: { 'Content-Type' : 'application/json'},
        body: JSON.stringify(values),
    });
    if (!response.ok) {
        throw new Error(await extractErrorMessage(response, 'Не вдалося створити лот'));
    }
    const json: unknown = await response.json();
    const updated =
        typeof json === 'object' && json !== null && 'data' in json
        ? (json as { data: unknown}).data
        : null;
    if (!isLot(updated)) {
        throw new Error('Некоректна відповідь сервера при оновлені лота');
    }
    return updated;
}

export async function updateLotApi(
  id: number,
  values: Partial<LotFormValues & { currentPrice: number; status: LotStatus }>
): Promise<Lot> {
  const response = await fetch(`${LOTS_URL}/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(values),
  });
  if (!response.ok) {
    throw new Error(await extractErrorMessage(response, 'Не вдалося оновити лот'));
  }

  const json: unknown = await response.json();
  const updated =
    typeof json === 'object' && json !== null && 'data' in json
      ? (json as { data: unknown }).data
      : null;

  if (!isLot(updated)) {
    throw new Error('Некоректна відповідь сервера при оновленні лота');
  }
  return updated;
}

export async function deleteLotApi(id: number): Promise<void> {
    const response = await fetch (`${LOTS_URL}/${id}`, {method: 'DELETE'});
    if (!response.ok) {
        throw new Error(await extractErrorMessage(response, 'Не вдалося видалити лот'));
    }
}