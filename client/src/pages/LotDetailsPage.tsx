import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { BidModal } from '../components/BidModal';
import { LotForm } from '../components/LotForm';
import { resolveImageUrl } from '../utils/image';
import type { LoadStatus } from '../hooks/useLots';
import type { Lot, LotFormValues } from '../types/lot';

interface LotDetailsPageProps {
  lots: Lot[];
  status: LoadStatus;
  onUpdateLot: (id: number, values: LotFormValues) => void;
  onPlaceBid: (lotId: number, amount: number) => void;
}

export function LotDetailsPage({
  lots,
  status,
  onUpdateLot,
  onPlaceBid,
}: LotDetailsPageProps) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [isBidding, setIsBidding] = useState(false);

  if (status === 'loading') {
    return <p className="status-loading">Завантаження лота...</p>;
  }

  const lotId = Number(id);
  const lot = lots.find((item) => item.id === lotId);

  if (!lot) {
    return (
        <section className='not-found'>
            <h1>Лот не знайдено</h1>
            <Link to="/" className='btn-primary'>
                Повернутися до каталогу
            </Link>
        </section>
    );
  }

 return (
    <article className="lot-details">
      <button type="button" className="btn-secondary" onClick={() => navigate(-1)}>
        Назад
      </button>

      <h1>{lot.title}</h1>
      <img
            src={resolveImageUrl(lot.imageUrl)}
            alt={lot.title}
            width={480}
            height={300}
            className="lot-details-image"
        />
      <p>{lot.description}</p>
      <p>Категорія: {lot.category}</p>
      <p>Стартова ціна: {lot.startingPrice.toFixed(2)} грн</p>
      <p>
        Поточна ставка: <strong>{lot.currentPrice.toFixed(2)} грн</strong>
      </p>
    <div className='lot-actions'>
        <button
            type='button'
            className='btn-primary'
            disabled={lot.status === 'closed'}
            onClick={() => setIsBidding(true)}
        >
            {lot.status === 'closed' ? 'Торги завершено' : 'Зробити ставку'}
        </button>

        <button
            type='button'
            className='btn-secondary'
            onClick={() => setIsEditing((prev) => !prev)}
        >
            {isEditing ? 'Скасувати редагування' : 'Редагувати лот'}
        </button>
    </div>

    {isEditing && (
        <LotForm
          initialValues={{
            title: lot.title,
            category: lot.category,
            description: lot.description,
            imageUrl: lot.imageUrl,
            startingPrice: lot.startingPrice,
          }}
          submitLabel='Зберегти зміни'
          onSubmit={(values) => {
            onUpdateLot(lot.id, values);
            setIsEditing(false);
          }}
          onCancel={() => setIsEditing(false)}
        />
      )}
      {isBidding && (
        <BidModal
          lot={lot}
          onClose={() => setIsBidding(false)}
          onSubmitBid={onPlaceBid}
        />
      )}
    </article>
  );
}