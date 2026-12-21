export const MAX_SVG_BYTES = 5 * 1024 * 1024;
export const MAX_OUTPUT_PIXELS = 100_000_000;

export type SvgInfo = { ok: true; width: number; height: number } | { ok: false; error: string };

const length = (v: string | undefined): number | null => {
  if (!v) return null;
  const m = /^\s*([0-9.]+)\s*(px|pt|pc|mm|cm|in)?\s*$/i.exec(v);
  if (!m) return null; // %, em and other relative units say nothing about size
  const n = Number(m[1]);
  const k = { px: 1, pt: 96 / 72, pc: 16, mm: 96 / 25.4, cm: 96 / 2.54, in: 96 }[(m[2] ?? 'px').toLowerCase() as 'px'];
  return n > 0 ? Math.round(n * k * 100) / 100 : null;
};

/** The size to draw an SVG at: its width and height, or its viewBox, or 300 x 150 like a browser. */
export function svgSize(text: string): SvgInfo {
  const open = /<svg\b[^>]*>/i.exec(text);
  if (!open) return { ok: false, error: 'This does not look like SVG code. It should start with <svg.' };
  const attr = (n: string) => new RegExp(`\\s${n}\\s*=\\s*["']([^"']*)["']`, 'i').exec(open[0])?.[1];
  const vb = attr('viewBox')?.trim().split(/[\s,]+/).map(Number);
  const box = vb && vb.length === 4 && vb.every(Number.isFinite) && vb[2] > 0 && vb[3] > 0 ? { w: vb[2], h: vb[3] } : null;
  let w = length(attr('width')), h = length(attr('height'));
  if (w && !h) h = box ? (w * box.h) / box.w : w / 2;
  else if (h && !w) w = box ? (h * box.w) / box.h : h * 2;
  else if (!w && !h) { w = box?.w ?? 300; h = box?.h ?? 150; }
  return { ok: true, width: w!, height: h! };
}

export function outputSize(w: number, h: number, scale: number): { width: number; height: number } | null {
  const width = Math.round(w * scale), height = Math.round(h * scale);
  return width < 1 || height < 1 || width * height > MAX_OUTPUT_PIXELS || Math.max(width, height) > 16384 ? null : { width, height };
}

/** Adds the namespace browsers need to draw an SVG that was copied without it. */
export const withNamespace = (text: string): string => (/<svg\b[^>]*\sxmlns\s*=/i.test(text) ? text : text.replace(/<svg\b/i, '<svg xmlns="http://www.w3.org/2000/svg"'));
