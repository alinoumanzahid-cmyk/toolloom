import { hexToRgb, rgbToHex, rgbToHsl, type Rgb } from '../image/color';

export function hslToRgb(h: number, s: number, l: number): Rgb {
  const sn = s / 100, ln = l / 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = sn * Math.min(ln, 1 - ln);
  const f = (n: number) => ln - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  const c = (x: number) => Math.round(x * 255);
  return { r: c(f(0)), g: c(f(8)), b: c(f(4)) };
}

export function rgbToCmyk({ r, g, b }: Rgb) {
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const k = 1 - Math.max(rn, gn, bn);
  if (k >= 1) return { c: 0, m: 0, y: 0, k: 100 };
  const p = (v: number) => Math.round(((1 - v - k) / (1 - k)) * 100);
  return { c: p(rn), m: p(gn), y: p(bn), k: Math.round(k * 100) };
}

const inByte = (n: number) => Number.isInteger(n) && n >= 0 && n <= 255;

/** Reads a colour typed as hex (#1e90ff or 1e9), rgb(30, 144, 255) or hsl(210, 100%, 56%). */
export function parseColor(text: string): Rgb | null {
  const t = text.trim();
  if (!t) return null;
  const hex = hexToRgb(t);
  if (hex) return hex;
  const nums = (s: string) => s.split(/[\s,\/]+/).filter(Boolean).map((x) => Number(x.replace('%', '')));
  const rgb = /^rgba?\(\s*([^)]*)\)$/i.exec(t);
  if (rgb) {
    const [r, g, b] = nums(rgb[1]);
    return [r, g, b].every(inByte) ? { r, g, b } : null;
  }
  const hsl = /^hsla?\(\s*([^)]*)\)$/i.exec(t);
  if (hsl) {
    const [h, s, l] = nums(hsl[1]);
    if (![h, s, l].every(Number.isFinite) || s < 0 || s > 100 || l < 0 || l > 100) return null;
    return hslToRgb(((h % 360) + 360) % 360, s, l);
  }
  return null;
}

export function colorFormats(c: Rgb) {
  const hsl = rgbToHsl(c), cmyk = rgbToCmyk(c);
  return {
    hex: rgbToHex(c),
    rgb: `rgb(${c.r}, ${c.g}, ${c.b})`,
    hsl: `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`,
    cmyk: `cmyk(${cmyk.c}%, ${cmyk.m}%, ${cmyk.y}%, ${cmyk.k}%)`,
  };
}
