import { PDFArray, PDFBool, PDFDict, PDFDocument, PDFName, PDFNumber, PDFRawStream, type PDFRef } from 'pdf-lib';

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

/** Re-encodes a JPEG at the given size and quality, or returns null if it cannot. */
export type Recompress = (jpeg: Uint8Array, width: number, height: number, quality: number) => Promise<Uint8Array | null>;

export type CompressStats = { images: number; eligible: number; replaced: number };

const MAX_PIXELS = 100_000_000;
const KEEP_OUT = new Set(['Length', 'Width', 'Height', 'ColorSpace', 'BitsPerComponent', 'Filter', 'DecodeParms', 'Decode']);
const name = (s: string) => PDFName.of(s);

/** Recompresses the JPEG images in `doc` in place. Only replaces an image when that makes it smaller. */
export async function compressImages(doc: PDFDocument, level: Level, recompress: Recompress, onProgress?: (done: number, total: number) => void): Promise<CompressStats> {
  const { quality, maxSide } = SETTINGS[level];
  const targets: [PDFRef, PDFRawStream][] = [];
  let images = 0;
  for (const [ref, obj] of doc.context.enumerateIndirectObjects()) {
    if (!(obj instanceof PDFRawStream) || obj.dict.get(name('Subtype')) !== name('Image')) continue;
    images++;
    const d = obj.dict;
    const mask = d.get(name('ImageMask'));
    // Skip: other filters, stencil masks, /Decode arrays, and colour-key masks (an array /Mask depends on exact sample values).
    if (d.get(name('Filter')) !== name('DCTDecode') || (mask instanceof PDFBool && mask.asBoolean()) || d.has(name('Decode')) || d.get(name('Mask')) instanceof PDFArray) continue;
    targets.push([ref, obj]);
  }
  const stats: CompressStats = { images, eligible: 0, replaced: 0 };
  let done = 0;
  for (const [ref, obj] of targets) {
    onProgress?.(done++, targets.length);
    const original = obj.getContents();
    const info = jpegInfo(original);
    if (!info || info.precision !== 8 || (info.components !== 1 && info.components !== 3) || info.width * info.height > MAX_PIXELS) continue;
    stats.eligible++;
    const size = compressDims(info.width, info.height, maxSide);
    const bytes = await recompress(original, size.width, size.height, quality);
    if (!bytes || bytes.length >= original.length * 0.95) continue;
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
