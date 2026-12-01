import { recipePhotoLimit } from '../recipe-photo.ts';

export async function readRecipePhoto(value: FormDataEntryValue | null) {
  if (value == null || (typeof value !== 'string' && !value.name && !value.size)) return null;
  if (typeof value === 'string' || !value.size || value.size > recipePhotoLimit) return false;

  const bytes = Buffer.from(await value.arrayBuffer());
  if (bytes.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return { bytes, type: 'image/jpeg' };
  if (bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return { bytes, type: 'image/png' };
  if (bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP') return { bytes, type: 'image/webp' };
  return false;
}
