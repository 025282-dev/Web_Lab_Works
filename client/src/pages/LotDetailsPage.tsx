import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { BidModal } from '../components/BidModal';
import { LotForm } from '../components/LotForm';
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