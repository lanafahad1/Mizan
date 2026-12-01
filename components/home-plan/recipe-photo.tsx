import { getT } from '@/lib/i18n/server';

export async function RecipePhoto({ id }: { id: string }) {
  const t = await getT();
  const src = `/api/home-recipe-photos/${id}`;
  return <a href={src} target="_blank" rel="noopener" className="grid w-fit gap-1 text-sm font-semibold text-primary">
    {/* This authenticated image must reach the browser directly with its session cookie. */}
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={src} alt={t('Photo attached to the recipe')} loading="lazy" decoding="async" className="max-h-48 max-w-full rounded-xl object-contain" />
    {t('View attached photo')}
  </a>;
}
