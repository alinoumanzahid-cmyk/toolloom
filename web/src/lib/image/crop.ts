export type CropRect = { x: number; y: number; width: number; height: number };

export const RATIOS: { id: string; label: string; ratio: number | null }[] = [
  { id: 'original', label: 'Original shape', ratio: null },
  { id: '1:1', label: '1:1 square', ratio: 1 },
  { id: '4:3', label: '4:3', ratio: 4 / 3 },
  { id: '3:2', label: '3:2', ratio: 3 / 2 },
  { id: '16:9', label: '16:9 wide', ratio: 16 / 9 },
  { id: '9:16', label: '9:16 story', ratio: 9 / 16 },
  { id: '3:4', label: '3:4 portrait', ratio: 3 / 4 },
];

/**
 * The crop box for an image. `ratio` is width/height (null keeps the image's own shape),
 * `zoom` is 0.1 to 1 of the largest box that fits, and `posX`/`posY` (0 to 1) place it.
 */
export function cropRect(width: number, height: number, ratio: number | null, zoom: number, posX: number, posY: number): CropRect {
  const r = ratio ?? width / height;
  const fullH = width / height > r ? height : width / r;
  const fullW = width / height > r ? height * r : width;
  const w = Math.min(width, Math.max(1, Math.floor(fullW * zoom + 0.5)));
  const h = Math.min(height, Math.max(1, Math.floor(fullH * zoom + 0.5)));
  return { x: Math.floor((width - w) * posX + 0.5), y: Math.floor((height - h) * posY + 0.5), width: w, height: h };
}
