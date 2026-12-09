import { Link } from 'react-router-dom';
import type { Lot } from '../types/lot';
import { resolveImageUrl } from '../utils/image';

interface LotCardProps {
  lot: Lot;
  onBidClick: (lot: Lot) => void;
}

export function LotCard({ lot, onBidClick }: LotCardProps) {
  const isClosed = lot.status === 'closed';

  return (
    <article className="lot-card">
        <img
        src={resolveImageUrl(lot.imageUrl)}
        alt={lot.title}
        width={320}
        height={200}
        className="lot-image"
        />

        <div className="lot-body">
            <div className="lot-meta">
                <span className="lot-category">{lot.category}</span>
                <span className={`lot-status status-${lot.status}`}>
                {isClosed ? 'Закрито' : 'Активний'}
                </span>
            </div>
            <h3>{lot.title}</h3>
            <p className="lot-desc">{lot.description}</p>
            <p className="lot-prices">
                Поточна ставка: <strong>{lot.currentPrice} грн</strong>
            </p>
            <div className="lot-actions">
                <Link to={`/lots/${lot.id}`} className="btn-secondary">
                    Детальніше
                </Link>
                <button
                    type="button"
                    className="btn-primary"
                    disabled={isClosed}
                    onClick={() => onBidClick(lot)}
                >
                    {isClosed ? 'Торги завершено' : 'Зробити ставку'}
                </button>
            </div>
        </div>
    </article>
  );
}