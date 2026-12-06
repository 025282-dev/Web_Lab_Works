import { Link } from 'react-router-dom';
import type { Lot } from '../types/lot';

interface LotCardProps {
  lot: Lot;
  onBidClick: (lot: Lot) => void;
}

export function LotCard({ lot, onBidClick }: LotCardProps) {
  const isClosed = lot.status === 'closed';