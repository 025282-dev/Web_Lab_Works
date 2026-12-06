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

   if (title.trim().length < 3) {
      nextErrors.title = 'Назва має містити щонайменше 3 символи';
    }
    if (description.trim().length < 5) {
      nextErrors.description = 'Опис має містити щонайменше 5 символів';
    }
    if (!Number.isFinite(priceNum) || priceNum <= 0) {
      nextErrors.startingPrice = 'Стартова ціна має бути більшою за 0';
    }
    if (imageUrl.trim().length === 0) {
      nextErrors.imageUrl = 'Вкажіть шлях до зображення';
    }