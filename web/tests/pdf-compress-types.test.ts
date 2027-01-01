import { deflateSync, inflateSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { PDFDocument, PDFName, PDFRawStream } from 'pdf-lib';
import { compressImages, unpredict, type Recompress } from '@/lib/pdf/compress';
import { tidyPdf } from '@/lib/pdf/tidy';
import { JPEG_RGB, bytes } from './fixtures-jpeg';

const TINY = Uint8Array.of(0xff, 0xd8, 0xff, 0xd9);
const N = (s: string) => PDFName.of(s);
const images = (d: PDFDocument) => d.context.enumerateIndirectObjects().filter((e) => e[1] instanceof PDFRawStream && e[1].dict.get(N('Subtype')) === N('Image'));

/** A page with one 400x400 lossless picture, stored the way scanners and screenshot exports do it. */
async function losslessPdf(colors: 1 | 3, extra: Record<string, unknown> = {}, side = 400) {
  const doc = await PDFDocument.create();
  const page = doc.addPage([400, 400]);
  const rows = Buffer.alloc((side * colors + 1) * side);
  for (let y = 0; y < side; y++) for (let x = 0; x < side * colors; x++) rows[y * (side * colors + 1) + 1 + x] = (x * 7 + y * y) & 255;
  const ref = doc.context.register(doc.context.stream(deflateSync(rows), {
    Type: 'XObject', Subtype: 'Image', Width: side, Height: side, BitsPerComponent: 8,
    ColorSpace: colors === 3 ? 'DeviceRGB' : 'DeviceGray', Filter: 'FlateDecode',
    DecodeParms: { Predictor: 15, Colors: colors, Columns: side }, ...extra,
  }));
  page.node.setXObject(N('Im0'), ref);
  return PDFDocument.load(await doc.save());
}

describe('lossless pictures', () => {
  it('reverses PNG row filters', () => {
    // row 1 "sub", row 2 "up"
    expect([...unpredict(Uint8Array.of(1, 5, 5, 5, 2, 1, 1, 1), 3, 1, 2)!]).toEqual([5, 10, 15, 6, 11, 16]);
    expect([...unpredict(Uint8Array.of(3, 10, 10, 4, 1, 1), 2, 1, 2)!]).toEqual([10, 15, 11, 16]);
    expect(unpredict(Uint8Array.of(9, 0), 1, 1, 1)).toBeNull();
  });
  it.each([1, 3] as const)('turns a %i-channel picture into a smaller JPEG', async (colors) => {
    const doc = await losslessPdf(colors);
    let size = 0;
    const fake: Recompress = async (src) => { if (!(src instanceof Uint8Array)) size = src.rgba.length; return TINY; };
    expect(await compressImages(doc, 'medium', fake)).toEqual({ images: 1, eligible: 1, replaced: 1 });
    expect(size).toBe(400 * 400 * 4);
    const img = images(doc)[0][1] as PDFRawStream;
    expect(img.dict.get(N('Filter'))).toBe(N('DCTDecode'));
    expect(img.dict.get(N('DecodeParms'))).toBeUndefined();
  });
  it('leaves small graphics and CMYK alone', async () => {
    const fake: Recompress = async () => TINY;
    expect((await compressImages(await losslessPdf(3, {}, 100), 'high', fake)).eligible).toBe(0);
    expect((await compressImages(await losslessPdf(3, { ColorSpace: 'DeviceCMYK' }), 'high', fake)).eligible).toBe(0);
  });
});

describe('lossless clean-up', () => {
  it('shares identical pictures, drops unused objects and packs plain streams', async () => {
    const doc = await PDFDocument.create();
    for (let i = 0; i < 2; i++) {
      const img = await doc.embedJpg(bytes(JPEG_RGB));
      doc.addPage([200, 200]).drawImage(img, { x: 0, y: 0, width: 100, height: 100 });
    }
    const text = 'BT ET '.repeat(500);
    const plain = doc.context.register(doc.context.stream(text));
    doc.getPage(0).node.addContentStream(plain);
    const loaded = await PDFDocument.load(await doc.save());
    loaded.context.register(loaded.context.stream('orphan '.repeat(1000)));
    const before = (await loaded.save()).length;
    expect(images(loaded)).toHaveLength(2);
    await tidyPdf(loaded);
    const out = await loaded.save();
    expect(out.length).toBeLessThan(before - 5000);
    const again = await PDFDocument.load(out);
    expect(again.getPageCount()).toBe(2);
    expect(images(again)).toHaveLength(1);
    const packed = again.context.enumerateIndirectObjects().map(([, o]) => o).filter((o): o is PDFRawStream => o instanceof PDFRawStream && o.dict.get(N('Filter')) === N('FlateDecode'));
    expect(packed.some((s) => { try { return inflateSync(s.getContents()).toString() === text; } catch { return false; } })).toBe(true);
    const names = again.getPages().map((p) => p.node.Resources()!.lookup(N('XObject')));
    expect(names).toHaveLength(2);
  });
});
