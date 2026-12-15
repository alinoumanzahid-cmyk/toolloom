import { describe, it, expect } from 'vitest';
import { darkRuns, makeQr, qrPath, qrSvg, isHex, MAX_BYTES } from '@/lib/qr/qr';
import { cropRect } from '@/lib/image/crop';
import { buildPdf, layoutPdfPage } from '@/lib/pdf/pdf';

describe('qr code', () => {
  it('has the three finder patterns', () => {
    const r = makeQr('https://example.com', 'M');
    if (!r.ok) throw new Error(r.error);
    const n = r.modules;
    const finder = (r0: number, c0: number) => {
      for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) {
        const edge = i === 0 || i === 6 || j === 0 || j === 6;
        const core = i >= 2 && i <= 4 && j >= 2 && j <= 4;
        expect(r.dark[r0 + i][c0 + j]).toBe(edge || core);
      }
    };
    finder(0, 0); finder(0, n - 7); finder(n - 7, 0);
  });
  it('is deterministic and differs for different text', () => {
    expect(makeQr('abc', 'L')).toEqual(makeQr('abc', 'L'));
    expect(makeQr('abc', 'L')).not.toEqual(makeQr('abd', 'L'));
  });
  it('counts UTF-8 bytes, not characters', () => {
    const a = makeQr('é'.repeat(8), 'H'), b = makeQr('e'.repeat(8), 'H');
    if (!a.ok || !b.ok) throw new Error('failed');
    expect(a.version).toBeGreaterThan(b.version);
  });
  it('rejects empty, over-long and too-big-for-level text', () => {
    expect(makeQr('', 'M').ok).toBe(false);
    expect(makeQr('a'.repeat(MAX_BYTES + 1), 'L').ok).toBe(false);
    expect(makeQr('a'.repeat(MAX_BYTES), 'H').ok).toBe(false);
    expect(makeQr('a'.repeat(MAX_BYTES), 'L').ok).toBe(true);
  });
  it('svg is valid-looking and path covers every dark module', () => {
    const r = makeQr('hi', 'L');
    if (!r.ok) throw new Error(r.error);
    const svg = qrSvg(r.dark, 4, 300, '#000000', '#ffffff');
    expect(svg.startsWith('<svg ')).toBe(true);
    expect(svg).toContain(`viewBox="0 0 ${r.modules + 8} ${r.modules + 8}"`);
    const dark = r.dark.flat().filter(Boolean).length;
    expect(darkRuns(r.dark).reduce((s, x) => s + x[2], 0)).toBe(dark);
    expect(qrPath(r.dark, 0).startsWith('M')).toBe(true);
  });
  it('validates hex colours', () => {
    expect(isHex('#00ff00')).toBe(true);
    expect(isHex('red')).toBe(false);
    expect(isHex('#fff')).toBe(false);
    expect(isHex('"><script>')).toBe(false);
  });
});

describe('crop', () => {
  it('never leaves the image', () => {
    for (const [w, h] of [[1200, 800], [37, 5000], [1, 1], [640, 480]]) for (const ratio of [null, 1, 16 / 9, 9 / 16]) for (const zoom of [0.1, 0.5, 1]) for (const p of [0, 0.5, 1]) {
      const r = cropRect(w, h, ratio, zoom, p, 1 - p);
      expect(r.x).toBeGreaterThanOrEqual(0);
      expect(r.y).toBeGreaterThanOrEqual(0);
      expect(r.x + r.width).toBeLessThanOrEqual(w);
      expect(r.y + r.height).toBeLessThanOrEqual(h);
      expect(r.width).toBeGreaterThanOrEqual(1);
    }
  });
});

describe('pdf', () => {
  const jpeg = Uint8Array.from([0xff, 0xd8, 0xff, 0xd9]);
  const page = { jpeg, imageWidth: 10, imageHeight: 20, layout: layoutPdfPage(10, 20, 'a4', 'auto', 0) };
  it('has valid structure and xref offsets', () => {
    const bytes = buildPdf([page, page, page]);
    const text = new TextDecoder('latin1').decode(bytes);
    expect(text.startsWith('%PDF-1.4')).toBe(true);
    expect(text.trimEnd().endsWith('%%EOF')).toBe(true);
    expect(text).toContain('/Count 3');
    const xrefAt = Number(/startxref\n(\d+)/.exec(text)![1]);
    expect(text.slice(xrefAt, xrefAt + 4)).toBe('xref');
    const entries = [...text.slice(xrefAt).matchAll(/(\d{10}) 00000 n /g)].map((m) => Number(m[1]));
    expect(entries).toHaveLength(2 + 9);
    entries.forEach((off, i) => expect(text.slice(off, off + `${i + 1} 0 obj`.length)).toBe(`${i + 1} 0 obj`));
  });
  it('stores the image bytes untouched', () => {
    const bytes = buildPdf([page]);
    const hay = Array.from(bytes).join(',');
    expect(hay).toContain('255,216,255,217');
  });
});
