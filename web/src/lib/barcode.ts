import { CODE128_PATTERNS, CODE128_STOP, CODE39_EDGE, CODE39_PATTERNS } from './gen/barcode-tables';

export type BarcodeType = 'code128' | 'ean13' | 'upca' | 'code39';
export type Barcode = { ok: true; text: string; modules: string } | { ok: false; error: string };

export const BARCODE_TYPES: { v: BarcodeType; label: string; hint: string }[] = [
  { v: 'code128', label: 'Code 128', hint: 'Letters, numbers and symbols. Good for shipping labels and inventory.' },
  { v: 'ean13', label: 'EAN-13', hint: '12 or 13 digits. Used on products sold in most of the world.' },
  { v: 'upca', label: 'UPC-A', hint: '11 or 12 digits. Used on products in the USA and Canada.' },
  { v: 'code39', label: 'Code 39', hint: 'Capital letters, digits and - . $ / + % and space.' },
];

const L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'];
const G = ['0100111', '0110011', '0011011', '0100001', '0011101', '0111001', '0000101', '0010001', '0001001', '0010111'];
const R = ['1110010', '1100110', '1101100', '1000010', '1011100', '1001110', '1010000', '1000100', '1001000', '1110100'];
const PARITY = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];

/** Check digit for EAN-13 (12 digits in) and UPC-A (11 digits in): digits are weighted 3 and 1 from the right. */
export function checkDigit(digits: string): number {
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    const d = Number(digits[digits.length - 1 - i]);
    sum += i % 2 === 0 ? d * 3 : d;
  }
  return (10 - (sum % 10)) % 10;
}

function ean13(input: string): Barcode {
  if (!/^\d{12,13}$/.test(input)) return { ok: false, error: 'EAN-13 needs 12 digits (the check digit is added) or 13 digits.' };
  const body = input.slice(0, 12);
  const cd = checkDigit(body);
  if (input.length === 13 && Number(input[12]) !== cd) return { ok: false, error: `The last digit should be ${cd} for these numbers, not ${input[12]}. Remove it and it will be added for you.` };
  const full = body + cd;
  const par = PARITY[Number(full[0])];
  let m = '101';
  for (let i = 0; i < 6; i++) m += (par[i] === 'L' ? L : G)[Number(full[i + 1])];
  m += '01010';
  for (let i = 7; i < 13; i++) m += R[Number(full[i])];
  m += '101';
  return { ok: true, text: full, modules: m };
}

function upca(input: string): Barcode {
  if (!/^\d{11,12}$/.test(input)) return { ok: false, error: 'UPC-A needs 11 digits (the check digit is added) or 12 digits.' };
  const body = input.slice(0, 11);
  const cd = checkDigit(body);
  if (input.length === 12 && Number(input[11]) !== cd) return { ok: false, error: `The last digit should be ${cd} for these numbers, not ${input[11]}. Remove it and it will be added for you.` };
  const r = ean13('0' + body + cd); // a UPC-A is an EAN-13 that starts with 0
  return r.ok ? { ok: true, text: body + cd, modules: r.modules } : r;
}

function code39(input: string): Barcode {
  const t = input.toUpperCase();
  if (t === '') return { ok: false, error: 'Enter some text.' };
  if (t.length > 40) return { ok: false, error: 'Use 40 characters or fewer.' };
  const bad = [...t].find((c) => !(c in CODE39_PATTERNS));
  if (bad) return { ok: false, error: `Code 39 cannot hold “${bad}”. Use capital letters, digits, space and - . $ / + %.` };
  const parts = [CODE39_EDGE, ...[...t].map((c) => CODE39_PATTERNS[c]), CODE39_EDGE];
  return { ok: true, text: t, modules: parts.join('0') };
}

/** Subset C packs two digits per symbol, so even-length numbers use it. Everything else uses subset B (ASCII 32 to 126). */
function code128(input: string): Barcode {
  if (input === '') return { ok: false, error: 'Enter some text.' };
  if (input.length > 80) return { ok: false, error: 'Use 80 characters or fewer.' };
  const bad = [...input].find((c) => c < ' ' || c > '~');
  if (bad) return { ok: false, error: 'Code 128 here supports letters, digits and keyboard symbols only (no accents or emoji).' };
  const values: number[] = [];
  if (/^\d+$/.test(input) && input.length % 2 === 0) {
    values.push(105);
    for (let i = 0; i < input.length; i += 2) values.push(Number(input.slice(i, i + 2)));
  } else {
    values.push(104);
    for (const c of input) values.push(c.charCodeAt(0) - 32);
  }
  let sum = values[0];
  for (let i = 1; i < values.length; i++) sum += values[i] * i;
  values.push(sum % 103);
  return { ok: true, text: input, modules: values.map((v) => CODE128_PATTERNS[v]).join('') + CODE128_STOP };
}

export function encodeBarcode(type: BarcodeType, input: string): Barcode {
  const s = type === 'code128' ? input : input.trim();
  if (type === 'ean13') return ean13(s);
  if (type === 'upca') return upca(s);
  if (type === 'code39') return code39(s);
  return code128(s);
}

export type BarOptions = { moduleWidth: number; height: number; showText: boolean; quiet: number };
export const QUIET = 10;

/** Runs of bars as [startModule, widthInModules]. */
export function barRuns(modules: string): [number, number][] {
  const runs: [number, number][] = [];
  for (let i = 0; i < modules.length; ) {
    if (modules[i] === '1') { let j = i; while (j < modules.length && modules[j] === '1') j++; runs.push([i, j - i]); i = j; } else i++;
  }
  return runs;
}

/** Display text; EAN and UPC digits are grouped the way they are printed on products. */
export function displayText(type: BarcodeType, text: string): string {
  if (type === 'ean13') return `${text[0]} ${text.slice(1, 7)} ${text.slice(7)}`;
  if (type === 'upca') return `${text[0]} ${text.slice(1, 6)} ${text.slice(6, 11)} ${text[11]}`;
  return text;
}

export function barcodeSvg(type: BarcodeType, b: { text: string; modules: string }, o: BarOptions): string {
  const w = (b.modules.length + o.quiet * 2) * o.moduleWidth;
  const textH = o.showText ? Math.round(o.moduleWidth * 8) + 6 : 0;
  const h = o.height + textH + 8;
  const rects = barRuns(b.modules).map(([s, n]) => `<rect x="${(s + o.quiet) * o.moduleWidth}" y="4" width="${n * o.moduleWidth}" height="${o.height}"/>`).join('');
  const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const text = o.showText ? `<text x="${w / 2}" y="${4 + o.height + textH - 3}" font-family="monospace" font-size="${Math.round(o.moduleWidth * 8)}" text-anchor="middle" fill="#000">${esc(displayText(type, b.text))}</text>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="#fff"/><g fill="#000">${rects}</g>${text}</svg>`;
}
