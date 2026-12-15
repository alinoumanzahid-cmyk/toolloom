const UNITS = ['B', 'KB', 'MB', 'GB'];

/** 1536 -> "1.5 KB". Uses 1024-based units, one decimal (none for bytes). */
export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  let i = 0;
  let v = bytes;
  while (v >= 1024 && i < UNITS.length - 1) {
    v /= 1024;
    i++;
  }
  return i === 0 ? `${Math.round(v)} B` : `${v.toFixed(1)} ${UNITS[i]}`;
}

/** Whole-number percentage saved. Never negative. */
export function savedPercent(original: number, compressed: number): number {
  if (original <= 0 || compressed >= original) return 0;
  return Math.round(((original - compressed) / original) * 100);
}

export const EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

/** "My Photo.jpg" + image/webp + "-compressed" -> "My Photo-compressed.webp" */
export function outputName(name: string, mime: string, suffix: string): string {
  const dot = name.lastIndexOf('.');
  const base = dot > 0 ? name.slice(0, dot) : name;
  return `${base}${suffix}.${EXTENSIONS[mime] ?? 'img'}`;
}
