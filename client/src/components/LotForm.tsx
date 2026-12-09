import { useState } from 'react';
import type { ChangeEvent, SyntheticEvent } from 'react';
import type { LotCategory, LotFormValues } from '../types/lot';
import { compressImageToDataUrl, resolveImageUrl } from '../utils/image';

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
    const [startingPrice, setStartingPrice] = useState(initialValues ? String(initialValues.startingPrice) : '',);
    const [imageUrl, setImageUrl] = useState(initialValues?.imageUrl ?? 'logo.jpg');
    const [errors, setErrors] = useState<FormErrors>({});

const [uploading, setUploading] = useState(false);

const handleFileChange = async (e: ChangeEvent <HTMLInputElement>) => {
  const file = e.target.files?.[0];
  if (!file) return

  setUploading(true);
  setErrors((prev) => ({...prev, imageUrl: undefined}));

  try {
    const dataUrl = await compressImageToDataUrl(file);
    setImageUrl(dataUrl);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Не вдалося обробити фотографію';
    setErrors((prev) => ({...prev, imageUrl: message}));
  } finally {
    setUploading(false);
  }
};

const handleSubmit = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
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

    if (Object.keys(nextErrors).length > 0) {
        setErrors(nextErrors);
        return;
    }

    onSubmit({
        title: title.trim(),
        category,
        description: description.trim(),
        imageUrl: imageUrl.trim(),
        startingPrice: priceNum,
    });
  }

  return (
    <form className="lot-form" onSubmit={handleSubmit} noValidate>
      <label>
        Назва лоту:
        <input
          type="text"
            value={title}
            onChange={(e) => {
                setTitle(e.target.value);
                setErrors((prev) => ({ ...prev, title: undefined }));
            }}
         />
        {errors.title && <span className="field-error">{errors.title}</span>}
      </label>
        <label>
            Категорія:
            <select value={category} onChange={(e) => setCategory(e.target.value as LotCategory)}>
                <option value="pets">Тварини</option>
                <option value="tech">Технології</option>
                <option value="household">Для дому</option>
                <option value="other">Інше</option>
            </select>
        </label>
        <label>
            Стартова ціна (грн)
            <input
                 type="number"
                step="0.5"
                min="0.5"
                 value={startingPrice}
                onChange={(e) => {
                setStartingPrice(e.target.value);
                setErrors((prev) => ({ ...prev, startingPrice: undefined }));
                }}
             />
        {errors.startingPrice && <span className="field-error">{errors.startingPrice}</span>}
      </label>

        <label>
            Фото лота :
            <input
                type='file'
                accept='image/*'
                onChange={handleFileChange}
                disabled={uploading}
             />
             {uploading && <span>Обробка фото...</span>}
             {imageUrl && (
              <img
                  src={resolveImageUrl(imageUrl)}
                  alt="Попередній перегляд"
                  style={{ maxWidth: '200px', maxHeight: '140px', objectFit: 'cover', marginTop: '8px', borderRadius: '8px' }}
              />
             )}
             {errors.imageUrl && <span className="field-error">{errors.imageUrl}</span>}   
      </label>

        <label>
            Опис:
            <textarea
                rows={4}
                value={description}
                onChange={(e) => {
                    setDescription(e.target.value);
                    setErrors((prev) => ({...prev, description: undefined}));
                }}
            />
            {errors.description && <span className="field-error">{errors.description}</span>}
        </label>

        <div className='form-actions'>  
            {onCancel && (
                <button type='button' className='btn-secondary' onClick={onCancel}>
                    Скасувати
                </button>

            )}
          <button type='submit' className='btn-primary' disabled={uploading}>
            {uploading ? 'Обробка...' : submitLabel}
          </button>
        </div>
    </form>
    );
}