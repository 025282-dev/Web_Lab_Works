import type { Lot } from '../types/lot';
import { LotCard } from './LotCard';

interface LotListProps {
  lots: Lot[];
  onBidClick: (lot: Lot) => void;
}

export function LotList({ lots, onBidClick }: LotListProps) {
    if (lots.length === 0) {
        return <p className="empty-state">За вашим запитом лотів не знайдено.</p>;
    }

    return (
        <div className="lot-list" aria-label="Список лотів">
            {lots.map((lot) => (
                <LotCard key={lot.id} lot={lot} onBidClick={onBidClick} />
            ))}
        </div>
    );
}