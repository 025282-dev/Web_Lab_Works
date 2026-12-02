import type { Service, ServiceCategory } from '../types/service';

const VALID_CATEGORIES: readonly ServiceCategory[] = ['web', 'seo', 'support'];

export function isServiceCategory(value: unknown): value is ServiceCategory {
return (
    typeof value === 'string' &&
    VALID_CATEGORIES.includes(value as ServiceCategory)
  );
}

export function isService(value: unknown): value is Service {
    if (typeof value !== 'object' || value === null) {
        return false;
    }

const record = value as Record<string, unknown>;

return (
    typeof record.id === 'number' &&
    typeof record.title === 'string' &&
    isServiceCategory(record.category) &&
    typeof record.shortDesc === 'string' &&
    typeof record.price === 'string' &&
    typeof record.fullDesc === 'string'
  );
}

export function parseServiceArray(data: unknown): Service[] {
    if (!Array.isArray(data)) {
        throw new Error('Очікувався масив послугЄ');
    }

    const services: Service[] = [];
    for (const item of data) {
        if (isService(item)) {
            services.push(item);
        } else {
            console.warn('Некоректна структура послуги у service.json:');
        }
        services.push(item);
    } 
return services;
}