export type Size = { width: number; height: number };
export type ResizeMode = 'pixels' | 'percent';

export const MAX_SIDE = 16000;
export const MAX_PIXELS = 100_000_000;

export type ResizeInput = {
  original: Size;
  mode: ResizeMode;
  width: number | null;
  height: number | null;
  keepAspect: boolean;
  percent: number;
};

const px = (n: number) => Math.max(1, Math.round(n));

/** Works out the output size. With keepAspect, the width wins if both are given. */
export function computeDimensions(i: ResizeInput): Size {
  const { original: o } = i;
  if (i.mode === 'percent') {
    const f = i.percent / 100;
    return { width: px(o.width * f), height: px(o.height * f) };
  }
  const w = i.width && i.width > 0 ? i.width : null;
  const h = i.height && i.height > 0 ? i.height : null;
  if (i.keepAspect) {
    if (w) return { width: px(w), height: px((w * o.height) / o.width) };
    if (h) return { width: px((h * o.width) / o.height), height: px(h) };
    return { ...o };
  }
  return { width: px(w ?? o.width), height: px(h ?? o.height) };
}

export function validateOutput(width: number, height: number): { ok: boolean; reason?: string } {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width < 1 || height < 1) {
    return { ok: false, reason: 'Width and height must be at least 1 pixel.' };
  }
  if (width > MAX_SIDE || height > MAX_SIDE) {
    return { ok: false, reason: `Each side can be at most ${MAX_SIDE.toLocaleString('en-US')} pixels.` };
  }
  if (width * height > MAX_PIXELS) {
    return { ok: false, reason: 'The output would be larger than 100 megapixels.' };
  }
  return { ok: true };
}

export const PRESETS: { label: string; width: number; height: number }[] = [
  { label: 'Square post 1080 x 1080', width: 1080, height: 1080 },
  { label: 'Instagram portrait 1080 x 1350', width: 1080, height: 1350 },
  { label: 'Story 1080 x 1920', width: 1080, height: 1920 },
  { label: 'Full HD 1920 x 1080', width: 1920, height: 1080 },
  { label: 'HD 1280 x 720', width: 1280, height: 720 },
  { label: 'Facebook cover 820 x 312', width: 820, height: 312 },
  { label: 'YouTube thumbnail 1280 x 720', width: 1280, height: 720 },
  { label: 'Profile photo 400 x 400', width: 400, height: 400 },
  { label: 'Thumbnail 150 x 150', width: 150, height: 150 },
];

/** The centred part of the original that has the same shape as the box. */
export function coverRect(original: Size, box: Size): { x: number; y: number; width: number; height: number } {
  const scale = Math.max(box.width / original.width, box.height / original.height);
  const width = Math.min(original.width, box.width / scale), height = Math.min(original.height, box.height / scale);
  return { x: (original.width - width) / 2, y: (original.height - height) / 2, width, height };
}

/** Largest size that fits inside the box while keeping the original shape. Never enlarges beyond the box. */
export function fitWithin(original: Size, box: Size): Size {
  const scale = Math.min(box.width / original.width, box.height / original.height);
  return { width: px(original.width * scale), height: px(original.height * scale) };
}
