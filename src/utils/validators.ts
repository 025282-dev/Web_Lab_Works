import type { Service, ServiceCategory } from '../types/service';

const VALID_CATEGORIES: readonly ServiceCategory[] = ['web', 'seo', 'support'];

export function isServiceCategory(value: unknown): value is ServiceCategory {
return (
    typeof value === 'string' &&
    VALID_CATEGORIES.includes(value as ServiceCategory)
  );
}