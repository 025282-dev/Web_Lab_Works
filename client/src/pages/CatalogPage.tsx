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

  