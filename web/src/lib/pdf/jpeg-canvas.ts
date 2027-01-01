import type { Recompress } from './compress';

/** Browser implementation: decode the picture, draw it at the new size and encode it again. */
export const recompressJpeg: Recompress = async (source, width, height, quality) => {
  let bitmap: ImageBitmap;
  try {
    bitmap = source instanceof Uint8Array
      ? await createImageBitmap(new Blob([source as BlobPart], { type: 'image/jpeg' }), { imageOrientation: 'none' })
      : await createImageBitmap(new ImageData(source.rgba as Uint8ClampedArray<ArrayBuffer>, source.width, source.height));
  } catch {
    return null;
  }
  try {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bitmap, 0, 0, width, height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', quality));
    canvas.width = 0;
    canvas.height = 0;
    return blob ? new Uint8Array(await blob.arrayBuffer()) : null;
  } finally {
    bitmap.close();
  }
};
