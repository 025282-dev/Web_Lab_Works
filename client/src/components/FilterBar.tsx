import type { FilterCategory } from '../types/lot';

interface FilterBarProps {
  category: FilterCategory;
  query: string;
  totalCount: number;
  onCategoryChange: (category: FilterCategory) => void;
  onQueryChange: (query: string) => void;
}