import { PDFArray, PDFBool, PDFDict, PDFDocument, PDFName, PDFNumber, PDFRawStream, PDFRef } from 'pdf-lib';
import { inflate } from './tidy';

export type Level = 'low' | 'medium' | 'high';
export const LEVELS: { id: Level; label: string; hint: string }[] = [
  { id: 'low', label: 'Light', hint: 'best quality, smaller file' },
  { id: 'medium', label: 'Medium', hint: 'good quality, much smaller' },
  { id: 'high', label: 'Strong', hint: 'smallest file, softer images' },
];
const SETTINGS: Record<Level, { quality: number; maxSide: number }> = {
  low: { quality: 0.8, maxSide: 3000 },
  medium: { quality: 0.65, maxSide: 2000 },
  high: { quality: 0.5, maxSide: 1400 },
};

export const compressLevel = (level: Level) => SETTINGS[level];

/** Size after limiting the longest side to `maxSide` pixels. Never enlarges. */
export function compressDims(width: number, height: number, maxSide: number): { width: number; height: number } {
  const s = Math.min(1, maxSide / Math.max(width, height));
  return { width: Math.max(1, Math.floor(width * s + 0.5)), height: Math.max(1, Math.floor(height * s + 0.5)) };
}

export type JpegInfo = { width: number; height: number; components: number; precision: number };

/** Reads the size and number of colour channels from a JPEG's start-of-frame marker. */
export function jpegInfo(b: Uint8Array): JpegInfo | null {
  if (b.length < 4 || b[0] !== 0xff || b[1] !== 0xd8) return null;
  let i = 2;
  while (i + 9 < b.length) {
    if (b[i] !== 0xff) { i++; continue; }
    const marker = b[i + 1];
    if (marker === 0xff) { i++; continue; }
    if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) { i += 2; continue; }
    const len = (b[i + 2] << 8) | b[i + 3];
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      return { precision: b[i + 4], height: (b[i + 5] << 8) | b[i + 6], width: (b[i + 7] << 8) | b[i + 8], components: b[i + 9] };
    }
    i += 2 + len;
  }
  return null;
}

/** Decoded pixels of a losslessly stored picture. */
export type Pixels = { width: number; height: number; rgba: Uint8ClampedArray };

/** Encodes a JPEG or decoded pixels as a JPEG at the given size and quality, or returns null if it cannot. */
export type Recompress = (source: Uint8Array | Pixels, width: number, height: number, quality: number) => Promise<Uint8Array | null>;

export type CompressStats = { images: number; eligible: number; replaced: number };

const MAX_PIXELS = 100_000_000;
const KEEP_OUT = new Set(['Length', 'Width', 'Height', 'ColorSpace', 'BitsPerComponent', 'Filter', 'DecodeParms', 'Decode']);
const name = (s: string) => PDFName.of(s);

/** Reverses PNG row filtering, which most lossless images in PDFs use. */
export function unpredict(data: Uint8Array, columns: number, colors: number, rows: number): Uint8Array | null {
  const stride = columns * colors;
  if (data.length < (stride + 1) * rows) return null;
  const out = new Uint8Array(stride * rows);
  for (let y = 0; y < rows; y++) {
    const filter = data[y * (stride + 1)];
    if (filter > 4) return null;
    for (let x = 0; x < stride; x++) {
      const left = x >= colors ? out[y * stride + x - colors] : 0;
      const up = y > 0 ? out[(y - 1) * stride + x] : 0;
      const corner = y > 0 && x >= colors ? out[(y - 1) * stride + x - colors] : 0;
      let add = 0;
      if (filter === 1) add = left;
      else if (filter === 2) add = up;
      else if (filter === 3) add = (left + up) >> 1;
      else if (filter === 4) {
        const guess = left + up - corner;
        const a = Math.abs(guess - left), b = Math.abs(guess - up), c = Math.abs(guess - corner);
        add = a <= b && a <= c ? left : b <= c ? up : corner;
      }
      out[y * stride + x] = (data[y * (stride + 1) + 1 + x] + add) & 255;
    }
  }
  return out;
}

const filtersOf = (d: PDFDict): string[] => {
  const f = d.lookup(name('Filter'));
  if (f instanceof PDFName) return [f.decodeText()];
  return f instanceof PDFArray ? f.asArray().map((x) => (x instanceof PDFName ? x.decodeText() : '?')) : [];
};

/** 1 for grey, 3 for RGB, 0 for anything we leave alone (CMYK, palettes, spot colours). */
function channels(d: PDFDict): number {
  const cs = d.lookup(name('ColorSpace'));
  if (cs === name('DeviceGray')) return 1;
  if (cs === name('DeviceRGB')) return 3;
  if (cs instanceof PDFArray && cs.lookup(0) === name('ICCBased')) {
    const profile = cs.lookup(1);
    const n = profile instanceof PDFRawStream ? profile.dict.lookup(name('N')) : undefined;
    if (n instanceof PDFNumber && (n.asNumber() === 1 || n.asNumber() === 3)) return n.asNumber();
  }
  return 0;
}

const MAX_RAW_PIXELS = 40_000_000;
/** Smaller lossless pictures are usually logos and icons, which JPEG would smudge. */
const MIN_RAW_PIXELS = 100_000;

async function rawPixels(d: PDFDict, data: Uint8Array): Promise<Pixels | null> {
  const num = (dict: PDFDict, key: string) => { const v = dict.lookup(name(key)); return v instanceof PDFNumber ? v.asNumber() : undefined; };
  const width = num(d, 'Width'), height = num(d, 'Height'), colors = channels(d);
  if (!width || !height || !colors || num(d, 'BitsPerComponent') !== 8) return null;
  if (width * height < MIN_RAW_PIXELS || width * height > MAX_RAW_PIXELS) return null;
  let bytes = await inflate(data);
  if (!bytes) return null;
  let parms = d.lookup(name('DecodeParms'));
  if (parms instanceof PDFArray) parms = parms.lookup(0);
  const predictor = parms instanceof PDFDict ? num(parms, 'Predictor') ?? 1 : 1;
  if (predictor >= 10) bytes = unpredict(bytes, width, colors, height);
  else if (predictor !== 1) return null;
  if (!bytes || bytes.length < width * height * colors) return null;
  const rgba = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    for (let c = 0; c < 3; c++) rgba[i * 4 + c] = bytes[i * colors + (colors === 3 ? c : 0)];
    rgba[i * 4 + 3] = 255;
  }
  return { width, height, rgba };
}

/** Recompresses the photos and scans in `doc` in place. Only replaces an image when that makes it smaller. */
export async function compressImages(doc: PDFDocument, level: Level, recompress: Recompress, onProgress?: (done: number, total: number) => void): Promise<CompressStats> {
  const { quality, maxSide } = SETTINGS[level];
  const objects = doc.context.enumerateIndirectObjects();
  const all = objects.filter((e): e is [PDFRef, PDFRawStream] => e[1] instanceof PDFRawStream && e[1].dict.get(name('Subtype')) === name('Image'));
  // Transparency masks must stay exact, and pre-blended ("Matte") pictures must keep their size.
  const masks = new Set<PDFRef>();
  for (const [, obj] of all) for (const key of ['SMask', 'Mask']) { const v = obj.dict.get(name(key)); if (v instanceof PDFRef) masks.add(v); }
  const targets = all.filter(([, obj]) => {
    const d = obj.dict;
    const mask = d.get(name('ImageMask'));
    const soft = d.lookup(name('SMask'));
    const filters = filtersOf(d).join(' ');
    // Skip: other filters, stencil masks, /Decode arrays, and colour-key masks (an array /Mask depends on exact sample values).
    if (filters !== 'DCTDecode' && filters !== 'FlateDecode' && filters !== 'FlateDecode DCTDecode') return false;
    if ((mask instanceof PDFBool && mask.asBoolean()) || d.has(name('Decode')) || d.lookup(name('Mask')) instanceof PDFArray) return false;
    return !(soft instanceof PDFRawStream && soft.dict.has(name('Matte')));
  });
  const stats: CompressStats = { images: all.length, eligible: 0, replaced: 0 };
  let done = 0;
  for (const [ref, obj] of targets) {
    onProgress?.(done++, targets.length);
    const original = obj.getContents();
    const filters = filtersOf(obj.dict).join(' ');
    let source: Uint8Array | Pixels;
    let from: { width: number; height: number };
    if (filters === 'FlateDecode') {
      const pixels = masks.has(ref) ? null : await rawPixels(obj.dict, original);
      if (!pixels) continue;
      source = from = pixels;
    } else {
      const jpeg = filters === 'DCTDecode' ? original : await inflate(original);
      const info = jpeg && jpegInfo(jpeg);
      if (!jpeg || !info || info.precision !== 8 || (info.components !== 1 && info.components !== 3) || info.width * info.height > MAX_PIXELS) continue;
      source = jpeg;
      from = info;
    }
    stats.eligible++;
    const size = compressDims(from.width, from.height, maxSide);
    const bytes = await recompress(source, size.width, size.height, quality);
    // Turning a lossless picture into a JPEG costs some sharpness, so it must save clearly more.
    if (!bytes || bytes.length >= original.length * (filters === 'FlateDecode' ? 0.7 : 0.95)) continue;
    const dict = doc.context.obj({}) as PDFDict;
    for (const [k, v] of obj.dict.entries()) if (!KEEP_OUT.has(k.decodeText())) dict.set(k, v);
    dict.set(name('Width'), PDFNumber.of(size.width));
    dict.set(name('Height'), PDFNumber.of(size.height));
    dict.set(name('ColorSpace'), name('DeviceRGB'));
    dict.set(name('BitsPerComponent'), PDFNumber.of(8));
    dict.set(name('Filter'), name('DCTDecode'));
    doc.context.assign(ref, PDFRawStream.of(dict, bytes));
    stats.replaced++;
  }
  onProgress?.(targets.length, targets.length);
  return stats;
}
