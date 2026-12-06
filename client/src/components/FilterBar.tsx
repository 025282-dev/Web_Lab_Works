import type { FilterCategory } from '../types/lot';

interface FilterBarProps {
  category: FilterCategory;
  query: string;
  totalCount: number;
  onCategoryChange: (category: FilterCategory) => void;
  onQueryChange: (query: string) => void;
}

const FILTER_OPTIONS: readonly { value: FilterCategory; label: string }[] = [
    { value: 'all', label: 'Усі' },
    { value: 'pets', label: 'Тварини' },
    { value: 'tech', label: 'Технології' },
    { value: 'household', label: 'Для дому' },
    { value: 'other', label: 'Інше' },
];

export function FilterBar({
    category,
    query,
    totalCount,
    onCategoryChange,
    onQueryChange,
}: FilterBarProps) {
    return (
        <section className="filter-bar" aria-label="Фільтр лотів">
            <div className="filter-buttons">
                {FILTER_OPTIONS.map((opt) => (
                    <button
                        key={opt.value}
                        type="button"
                        className={category === opt.value ? 'btn-primary' : 'btn-secondary'}
                        onClick={() => onCategoryChange(opt.value)}
                    >
                        {opt.label}
                    </button>
                ))}
            </div>
            <div className="filter-search">
                <input
                    type="search"
                    placeholder="Пошук за назвою або описом..."
                    value={query}
                    onChange={(e) => onQueryChange(e.target.value)}
                    aria-label="Пошук лотів"
                />
                <span className="lots-count">Знайдено: {totalCount}</span>
            </div>
        </section>
    );
}
