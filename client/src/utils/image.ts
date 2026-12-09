export function resolveImageUrl(imageUrl: string): string {
  if (
    imageUrl.startsWith('http://') ||
    imageUrl.startsWith('https://') ||
    imageUrl.startsWith('data:')
  ) {
    return imageUrl;
  }
  return `${import.meta.env.BASE_URL}${imageUrl}`;
}

export async function compressImageToDataUrl(file: File): Promise<string> {
    if (!file.type.startsWith('image/')) {
        throw new Error ('Оберіть файл зображення (JPG, PNG, WebP');
    }

    const objectUrl = URL.createObjectURL(file);

    try {
        const img = await new Promise<HTMLImageElement>((resolve, reject) => {
            const el = new Image();
            el.onload = () => resolve(el);
            el.onerror = () => reject(new Error('Не вдалося прочитати зображення'));
            el.src = objectUrl;
        });

        const maxWidth = 800;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
            throw new Error('Браузер не підтримує обробку зображень');
        }

        ctx.drawImage(img, 0, 0, width, height);
        return canvas.toDataURL('image/jpeg', 0.75);
    } finally {
        URL.revokeObjectURL(objectUrl);
    }
}