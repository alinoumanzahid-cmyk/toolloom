import { describe, it, expect } from 'vitest';
import { PDFDocument, PDFName, PDFNumber, PDFRawStream } from 'pdf-lib';
import { compressImages, jpegInfo, type Recompress } from '@/lib/pdf/compress';
import { CACHE_KEY, CACHE_MS, RATES_URL, loadRates, parseRates } from '@/lib/currency/rates';
import { maskToAlpha } from '@/lib/image/background';
import { JPEG_CMYK, JPEG_GRAY, JPEG_RGB, bytes } from './fixtures-jpeg';

const TINY = Uint8Array.of(0xff, 0xd8, 0xff, 0xd9);
const fake: Recompress & { calls: number } = Object.assign(async () => { fake.calls++; return TINY; }, { calls: 0 });

async function pdfWith(...jpegs: string[]) {
  const d = await PDFDocument.create();
  for (const j of jpegs) {
    const img = await d.embedJpg(bytes(j));
    d.addPage([200, 200]).drawImage(img, { x: 0, y: 0, width: 100, height: 100 });
  }
  return PDFDocument.load(await d.save());
}
const streams = (d: PDFDocument) => [...d.context.enumerateIndirectObjects()].map(([, o]) => o).filter((o): o is PDFRawStream => o instanceof PDFRawStream && o.dict.get(PDFName.of('Subtype')) === PDFName.of('Image'));

describe('jpeg info', () => {
  it('reads size and channels', () => {
    expect(jpegInfo(bytes(JPEG_RGB))).toEqual({ width: 64, height: 48, components: 3, precision: 8 });
    expect(jpegInfo(bytes(JPEG_GRAY))).toMatchObject({ width: 32, components: 1 });
    expect(jpegInfo(bytes(JPEG_CMYK))).toMatchObject({ components: 4 });
    expect(jpegInfo(Uint8Array.of(1, 2, 3, 4, 5))).toBeNull();
  });
});

describe('pdf image compression', () => {
  it('replaces RGB and gray JPEGs and updates the dictionary', async () => {
    fake.calls = 0;
    const doc = await pdfWith(JPEG_RGB, JPEG_GRAY);
    const stats = await compressImages(doc, 'high', fake);
    expect(stats).toEqual({ images: 2, eligible: 2, replaced: 2 });
    for (const s of streams(doc)) {
      expect(s.getContents()).toEqual(TINY);
      expect(s.dict.get(PDFName.of('ColorSpace'))).toBe(PDFName.of('DeviceRGB'));
      expect(s.dict.get(PDFName.of('Filter'))).toBe(PDFName.of('DCTDecode'));
    }
    const out = await PDFDocument.load(await doc.save());
    expect(out.getPageCount()).toBe(2);
  });
  it('leaves CMYK JPEGs alone', async () => {
    fake.calls = 0;
    const doc = await pdfWith(JPEG_CMYK);
    expect(await compressImages(doc, 'medium', fake)).toEqual({ images: 1, eligible: 0, replaced: 0 });
    expect(fake.calls).toBe(0);
  });
  it('keeps the original when the new version is not smaller', async () => {
    const doc = await pdfWith(JPEG_RGB);
    const bigger: Recompress = async (j) => new Uint8Array((j as Uint8Array).length + 10);
    expect((await compressImages(doc, 'low', bigger)).replaced).toBe(0);
    const failing: Recompress = async () => null;
    expect((await compressImages(doc, 'low', failing)).replaced).toBe(0);
  });
  it('asks for the target size of the chosen level', async () => {
    const doc = await pdfWith(JPEG_RGB);
    let seen: number[] = [];
    await compressImages(doc, 'high', async (_j, w, h, q) => { seen = [w, h, q]; return null; });
    expect(seen).toEqual([64, 48, 0.5]);
  });
  it('reports progress', async () => {
    const doc = await pdfWith(JPEG_RGB, JPEG_RGB);
    const ticks: string[] = [];
    await compressImages(doc, 'low', fake, (d, t) => ticks.push(`${d}/${t}`));
    expect(ticks.at(-1)).toBe('2/2');
  });
  it('skips images with a Decode array', async () => {
    const doc = await pdfWith(JPEG_GRAY);
    streams(doc)[0].dict.set(PDFName.of('Decode'), doc.context.obj([PDFNumber.of(1), PDFNumber.of(0)]));
    expect((await compressImages(doc, 'low', fake)).eligible).toBe(0);
  });
});

describe('currency rates', () => {
  const body = { result: 'success', base_code: 'USD', time_last_update_utc: 'Tue, 15 Dec 2026 00:02:31 +0000', rates: Object.fromEntries(['USD', 'EUR', 'PKR', ...Array.from({ length: 30 }, (_, i) => `A${String.fromCharCode(65 + (i % 26))}${String.fromCharCode(65 + Math.floor(i / 26))}`)].map((k, i) => [k, i + 1])) };
  const store = () => { const m = new Map<string, string>(); return { m, getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) }; };
  const ok = (b: unknown) => (async () => new Response(JSON.stringify(b))) as typeof fetch;

  it('rejects malformed responses', () => {
    expect(parseRates(null, 0)).toBeNull();
    expect(parseRates({ result: 'error' }, 0)).toBeNull();
    expect(parseRates({ ...body, rates: { USD: 1 } }, 0)).toBeNull();
    expect(parseRates({ ...body, rates: { ...body.rates, EUR: -2, XXX: 'a' } }, 0)!.rates.EUR).toBeUndefined();
  });
  it('downloads, saves, then reuses the saved copy', async () => {
    const s = store(); let calls = 0;
    const f = (async (...a: Parameters<typeof fetch>) => { calls++; return ok(body)(...a); }) as typeof fetch;
    const first = await loadRates(f, s, 1000);
    expect(first.stale).toBe(false);
    expect(s.m.has(CACHE_KEY)).toBe(true);
    await loadRates(f, s, 1000 + CACHE_MS - 1);
    expect(calls).toBe(1);
    await loadRates(f, s, 1000 + CACHE_MS + 1);
    expect(calls).toBe(2);
  });
  it('uses an old saved copy when the download fails, and says so', async () => {
    const s = store();
    await loadRates(ok(body), s, 0);
    const down = (async () => { throw new TypeError('offline'); }) as typeof fetch;
    const r = await loadRates(down, s, CACHE_MS * 5);
    expect(r.stale).toBe(true);
    expect(RATES_URL).toContain('open.er-api.com');
  });
  it('fails clearly with nothing saved, and survives broken saved data and blocked storage', async () => {
    const down = (async () => new Response('x', { status: 500 })) as typeof fetch;
    await expect(loadRates(down, store(), 0)).rejects.toThrow('could not be loaded');
    const bad = store(); bad.m.set(CACHE_KEY, '{nope');
    expect((await loadRates(ok(body), bad, 0)).stale).toBe(false);
    expect((await loadRates(ok(body), null, 0)).table.base).toBe('USD');
  });
});

describe('mask to alpha', () => {
  it('covers the full range and handles a flat mask', () => {
    expect([...maskToAlpha(Float32Array.of(2, 4, 3))]).toEqual([0, 255, 128]);
    expect([...maskToAlpha(Float32Array.of(7, 7))]).toEqual([0, 0]);
  });
  it('handles a big mask quickly', () => {
    const a = new Float32Array(1024 * 1024).map((_, i) => i / 1000);
    const t = Date.now();
    expect(maskToAlpha(a)[a.length - 1]).toBe(255);
    expect(Date.now() - t).toBeLessThan(1000);
  });
});
