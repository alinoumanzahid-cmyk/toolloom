import qrcode from 'qrcode-generator';

export type Ecc = 'L' | 'M' | 'Q' | 'H';
export const ECC_LEVELS: { id: Ecc; label: string }[] = [
  { id: 'L', label: 'Low (7%)' },
  { id: 'M', label: 'Medium (15%)' },
  { id: 'Q', label: 'Quartile (25%)' },
  { id: 'H', label: 'High (30%)' },
];

export const MAX_BYTES = 1500;

// The library's default text encoding is not UTF-8, so supply our own.
qrcode.stringToBytes = (s: string) => Array.from(new TextEncoder().encode(s));

export type QrResult = { ok: true; modules: number; version: number; dark: boolean[][] } | { ok: false; error: string };

export function makeQr(text: string, ecc: Ecc): QrResult {
  if (text === '') return { ok: false, error: 'Enter some text or a link.' };
  if (new TextEncoder().encode(text).length > MAX_BYTES) return { ok: false, error: `That is too long. Use at most ${MAX_BYTES} bytes (about ${MAX_BYTES} English characters).` };
  try {
    const qr = qrcode(0, ecc);
    qr.addData(text, 'Byte');
    qr.make();
    const n = qr.getModuleCount();
    const dark = Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => qr.isDark(r, c)));
    return { ok: true, modules: n, version: (n - 17) / 4, dark };
  } catch {
    return { ok: false, error: 'That text is too long for this error correction level. Shorten it or choose a lower level.' };
  }
}

/** Modules per side for `bytes` bytes of text, used for the shared test vectors. */
export function qrModuleCount(bytes: number, ecc: Ecc): number {
  const r = makeQr('a'.repeat(bytes), ecc);
  if (!r.ok) throw new Error(r.error);
  return r.modules;
}

/** Horizontal runs of dark modules, as [row, start column, length]. */
export function darkRuns(dark: boolean[][]): [number, number, number][] {
  const runs: [number, number, number][] = [];
  dark.forEach((row, r) => {
    let start = -1;
    for (let c = 0; c <= row.length; c++) {
      if (c < row.length && row[c]) { if (start < 0) start = c; }
      else if (start >= 0) { runs.push([r, start, c - start]); start = -1; }
    }
  });
  return runs;
}

export const isHex = (s: string): boolean => /^#[0-9a-fA-F]{6}$/.test(s);

/** SVG path covering every dark module, in module units shifted by the margin. */
export function qrPath(dark: boolean[][], margin: number): string {
  return darkRuns(dark).map(([r, c, len]) => `M${c + margin} ${r + margin}h${len}v1h-${len}z`).join('');
}

export function qrSvg(dark: boolean[][], margin: number, size: number, fg: string, bg: string): string {
  const total = dark.length + margin * 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${total} ${total}" shape-rendering="crispEdges"><rect width="${total}" height="${total}" fill="${bg}"/><path d="${qrPath(dark, margin)}" fill="${fg}"/></svg>`;
}

export function qrCanvas(dark: boolean[][], margin: number, size: number, fg: string, bg: string): HTMLCanvasElement {
  const total = dark.length + margin * 2;
  const cell = Math.max(1, Math.floor(size / total));
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = cell * total;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Your browser could not create a drawing surface.');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = fg;
  for (const [r, c, len] of darkRuns(dark)) ctx.fillRect((c + margin) * cell, (r + margin) * cell, len * cell, cell);
  return canvas;
}

const lum = (hex: string): number => {
  const ch = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const [r, g, b] = ch.map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** WCAG contrast ratio between two #rrggbb colours, rounded to 2 decimals. */
export function contrastRatio(a: string, b: string): number {
  const x = lum(a), y = lum(b);
  const ratio = (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  return Math.floor(ratio * 100 + 0.5) / 100;
}
