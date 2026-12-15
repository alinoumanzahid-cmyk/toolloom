export type Rotation = 0 | 90 | 180 | 270;

/** Turns the current angle by a quarter turn: +90 is clockwise, -90 is anticlockwise. */
export const turn = (current: Rotation, by: 90 | -90): Rotation => ((((current + by) % 360) + 360) % 360) as Rotation;

export function rotatedSize(width: number, height: number, rotation: Rotation): { width: number; height: number } {
  return rotation === 90 || rotation === 270 ? { width: height, height: width } : { width, height };
}

/** Draws the bitmap flipped (first) and then rotated clockwise. Browser only. */
export function drawTransformed(bitmap: ImageBitmap, rotation: Rotation, flipH: boolean, flipV: boolean): HTMLCanvasElement {
  const size = rotatedSize(bitmap.width, bitmap.height, rotation);
  const canvas = document.createElement('canvas');
  canvas.width = size.width;
  canvas.height = size.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Your browser could not create a drawing surface.');
  ctx.translate(size.width / 2, size.height / 2);
  ctx.rotate((rotation * Math.PI) / 180);
  ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
  ctx.drawImage(bitmap, -bitmap.width / 2, -bitmap.height / 2);
  return canvas;
}
