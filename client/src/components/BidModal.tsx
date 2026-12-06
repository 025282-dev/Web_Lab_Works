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