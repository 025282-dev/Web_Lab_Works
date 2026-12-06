import { useState } from 'react';
import type { FormEvent } from 'react';
import type { LotCategory, LotFormValues } from '../types/lot';

interface LotFormProps {
  initialValues?: LotFormValues;
  submitLabel?: string;
  onSubmit: (values: LotFormValues) => void;
  onCancel?: () => void;
}

type FormErrors = Partial<Record<'title' | 'description' | 'startingPrice' | 'imageUrl', string>>;