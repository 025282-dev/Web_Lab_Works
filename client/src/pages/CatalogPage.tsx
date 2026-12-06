import { useState } from 'react';
import { BidModal } from '../components/BidModal';
import { FilterBar } from '../components/FilterBar';
import { LotForm } from '../components/LotForm';
import { LotList } from '../components/LotList';
import type { LoadStatus } from '../hooks/useLots';
import type { FilterCategory, Lot, LotFormValues } from '../types/lot';

interface CatalogPageProps {
  lots: Lot[];
  status: LoadStatus;
  error: string | null;
  onRetry: () => void;
  onAddLot: (values: LotFormValues) => void;
  onPlaceBid: (lotId: number, amount: number) => void;
}

export function CatalogPage({
  lots,
  status,
  error,
  onRetry,
  onAddLot,
  onPlaceBid,
}: CatalogPageProps) {
  const [category, setCategory] = useState<FilterCategory>('all');
  const [query, setQuery] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [selectedLot, setSelectedLot] = useState<Lot | null>(null);

  const normalizedQuery = query.trim().toLowerCase();
  const filteredLots = lots.filter((lot) => {
    const matchesCategory = category === 'all' || lot.category === category
    const matchesQuery = 
        normalizedQuery === '' ||
        lot.title.toLowerCase().includes(normalizedQuery) ||
        lot.description.toLowerCase().includes(normalizedQuery);
   return matchesCategory && matchesQuery;
  });

  return (
    <section className='catalog-page'>
                <div className='page-header'>
                    <h1>Каталог лотів</h1>
                    <button
                        type='button'
                        className='btn-primary'
                        onClick={() => setShowForm((prev) => !prev)}
                    >
                        {showForm ? 'Сховати форму' : 'Додати лот'}
                    </button>
                </div>
            {showForm && (
                <LotForm
                   onSubmit={(values) => {
                        onAddLot(values);
                        setShowForm(false);
                    }}
                    onCancel={() => setShowForm(false)}
                />
            )}
                <FilterBar
                    category={category}
                    query={query}
                    totalCount={filteredLots.length}
                    onCategoryChange={setCategory}
                    onQueryChange={setQuery}
                />

                {status === 'loading' && <p className="status-loading">Завантаження лотів...</p>}

                {status === 'error' && (
                    <div className="status-error" role="alert">
                    <p>{error ?? 'Не вдалося завантажити лоти'}</p>
                    <button type="button" className="btn-primary" onClick={onRetry}>
                        Спробувати ще раз
                    </button>
                    </div>
                )}
                
                {status === 'success' && <LotList lots={filteredLots} onBidClick={setSelectedLot} />}

                {selectedLot && (
                    <BidModal
                    lot={selectedLot}
                    onClose={() => setSelectedLot(null)}
                    onSubmitBid={onPlaceBid}
                    />
                )}
       </section>
  );
}