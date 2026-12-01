'use client';

import { useState } from 'react';
import { useT } from '@/components/site/lang';
import { recipePhotoHint, recipePhotoLimit } from '@/lib/recipe-photo';

export function RecipePhotoField() {
  const { t } = useT();
  const [fileName, setFileName] = useState('');
  const [error, setError] = useState(false);

  return <div className="grid gap-1">
    <label className="w-fit cursor-pointer rounded-full border border-border px-4 py-2 text-sm font-semibold text-primary focus-within:ring-2 focus-within:ring-ring">
      {t('Attach a photo (optional)')}
      <input type="file" name="photo" accept="image/jpeg,image/png,image/webp" className="sr-only"
        aria-describedby="recipe-photo-hint" onChange={event => {
          const input = event.currentTarget;
          const file = input.files?.[0];
          const tooLarge = !!file && file.size > recipePhotoLimit;
          input.setCustomValidity(tooLarge ? t(recipePhotoHint) : '');
          setError(tooLarge);
          setFileName(file?.name ?? '');
        }} />
    </label>
    {fileName ? <p className="break-all text-sm" dir="auto">{fileName}</p> : null}
    <p id="recipe-photo-hint" role={error ? 'alert' : undefined} className={error ? 'text-sm text-destructive' : 'text-sm text-muted-foreground'}>{t(recipePhotoHint)}</p>
  </div>;
}
