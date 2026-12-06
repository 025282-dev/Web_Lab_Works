import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import type { Lot } from '../types/lot';

interface BidModalProps {
  lot: Lot;
  onClose: () => void;
  onSubmitBid: (lotId: number, amount: number) => void;
}