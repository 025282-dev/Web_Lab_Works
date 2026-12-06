import { useEffect, useRef, useState } from 'react';
import type { SyntheticEvent } from 'react';
import type { Lot } from '../types/lot';

interface BidModalProps {
  lot: Lot;
  onClose: () => void;
  onSubmitBid: (lotId: number, amount: number) => void;
}

export function BidModal({ lot, onClose, onSubmitBid }: BidModalProps) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const [amount, setAmount] = useState(String(lot.currentPrice + 1));
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const dialog = dialogRef.current;
         if (dialog && !dialog.open) {
            dialog.showModal();
        }
        return () => {
         if (dialog?.open) {
            dialog.close();
      }
    };
  }, []);

    const handleSubmit = (e: SyntheticEvent<HTMLFormElement>) => {
        e.preventDefault();
    const numeric = Number(amount);
    if (!Number.isFinite(numeric) || numeric <= lot.currentPrice) {
        setError(`Ставка має бути більшою за ${lot.currentPrice.toFixed(2)} грн`);
        return;
    }

    onSubmitBid(lot.id, numeric);
    onClose();
  };

  return (
    <dialog ref={dialogRef} className="bid-modal" onCancel={onClose}>
      <h2>Ставка на «{lot.title}»</h2>
      <p>Поточна ціна: {lot.currentPrice.toFixed(2)} грн</p>
      <form onSubmit={handleSubmit} noValidate>
        <label>
              Ваша ставка (грн):
              <input
                type="number"
                step="0.5"
                min={lot.currentPrice + 0.5}
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  setError(null);
                }}
              />
            </label>
            {error && <p className="field-error">{error}</p>}
            <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={onClose}>
                    Скасувати
                </button>
                <button type="submit" className="btn-primary">
                    Підтвердити ставку
                </button>
            </div> 
        </form>
    </dialog>
  );
}