export const DPI_CHOICES = [72, 100, 150, 200, 300] as const;
export const MAX_PIXELS = 25_000_000; // about 5000 x 5000: keeps phones from running out of memory
export const MAX_PAGES = 200;

/** Pixel size of a rendered page. `dpi` 72 means one pixel per PDF point; large pages are scaled down to MAX_PIXELS. */
export function renderSize(widthPt: number, heightPt: number, dpi: number): { scale: number; width: number; height: number; reduced: boolean } {
  let scale = dpi / 72;
  let reduced = false;
  if (widthPt * heightPt * scale * scale > MAX_PIXELS) {
    scale = Math.sqrt(MAX_PIXELS / (widthPt * heightPt));
    reduced = true;
  }
  return { scale, width: Math.max(1, Math.floor(widthPt * scale + 0.5)), height: Math.max(1, Math.floor(heightPt * scale + 0.5)), reduced };
}

/** File name for one page, numbered with enough zeros to sort correctly. */
export function pageFileName(base: string, page: number, total: number, ext: string): string {
  const digits = Math.max(2, String(total).length);
  return `${base}-page-${String(page).padStart(digits, '0')}.${ext}`;
}
