import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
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

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const numeric = Number(amount);
    if (!Number.isFinite(numeric) || numeric <= lot.currentPrice) {
        setError(`Ставка має бути більшою за ${lot.currentPrice.toFixed(2)} грн`);
        return;
    }