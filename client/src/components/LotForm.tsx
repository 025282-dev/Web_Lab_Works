import { useState } from 'react';
import type { SyntheticEvent } from 'react';
import type { LotCategory, LotFormValues } from '../types/lot';

interface LotFormProps {
  initialValues?: LotFormValues;
  submitLabel?: string;
  onSubmit: (values: LotFormValues) => void;
  onCancel?: () => void;
}

type FormErrors = Partial<Record<'title' | 'description' | 'startingPrice' | 'imageUrl', string>>;

export function LotForm({ initialValues, submitLabel = 'Створити лот', onSubmit, onCancel }: LotFormProps) {
    const [title, setTitle] = useState(initialValues?.title ?? '');
    const [category, setCategory] = useState<LotCategory>(initialValues?.category ?? 'other');
    const [description, setDescription] = useState(initialValues?.description ?? '');
    const [imageUrl, setImageUrl] = useState(initialValues?.imageUrl ?? '');
    const [startingPrice, setStartingPrice] = useState(initialValues ? String(initialValues.startingPrice) : '',);
    const [imageUrl, setImageUrl] = useState(initialValues?.imageUrl ?? 'logo.jpg');
    const [errors, setErrors] = useState<FormErrors>({});

const handleSubmit = (e: SyntheticEvent<HTMLFormElement>) => {
    const nextErrors: FormErrors = {};
    const priceNum = Number(startingPrice);