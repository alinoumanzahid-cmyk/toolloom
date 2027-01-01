// Browser-only image decode/encode helpers. Everything happens on the user's device.
import { MAX_INPUT_PIXELS } from './validate';

export type Decoded = { bitmap: ImageBitmap; width: number; height: number };

export async function decodeImage(file: File): Promise<Decoded> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file); // applies EXIF orientation
  } catch {
    throw new Error(`${file.name}: this image could not be read. It may be damaged.`);
  }
  if (bitmap.width * bitmap.height > MAX_INPUT_PIXELS) {
    bitmap.close();
    throw new Error(`${file.name}: the image is larger than 100 megapixels.`);
  }
  return { bitmap, width: bitmap.width, height: bitmap.height };
}

export type EncodeResult = { blob: Blob; mime: string; fellBack: boolean };

/**
 * Draws the bitmap at the given size and encodes it. If the browser cannot encode the
 * requested type (for example WebP in Safari) it silently returns PNG, so we report that.
 */
export async function encodeImage(
  bitmap: ImageBitmap,
  width: number,
  height: number,
  mime: string,
  quality: number,
  /** Part of the picture to use. The whole picture if left out. */
  from?: { x: number; y: number; width: number; height: number },
): Promise<EncodeResult> {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Your browser could not create a drawing surface.');
  if (mime === 'image/jpeg') {
    ctx.fillStyle = '#ffffff'; // JPEG has no transparency
    ctx.fillRect(0, 0, width, height);
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  if (from) ctx.drawImage(bitmap, from.x, from.y, from.width, from.height, 0, 0, width, height);
  else ctx.drawImage(bitmap, 0, 0, width, height);
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, mime, mime === 'image/png' ? undefined : quality),
  );
  canvas.width = 0; // release memory
  canvas.height = 0;
  if (!blob) throw new Error('The image could not be encoded. Try a smaller size.');
  return { blob, mime: blob.type, fellBack: blob.type !== mime };
}

export function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
