import { describe, expect, it } from 'vitest';
import { encodeGif, lzwEncode, type GifFrame } from '@/lib/video/gif';

// A plain decoder written from the GIF specification, used to check the encoder.
function lzwDecode(data: Uint8Array, minCode: number, count: number): Uint8Array {
  const clear = 1 << minCode, eoi = clear + 1;
  let size = minCode + 1, next = eoi + 2 - 1;
  let table: number[][] = [];
  const reset = () => { table = []; for (let i = 0; i < clear; i++) table[i] = [i]; table[clear] = []; table[eoi] = []; size = minCode + 1; next = eoi + 1; };
  reset();
  const out: number[] = [];
  let bitPos = 0, prev: number[] | null = null;
  while (out.length < count) {
    let code = 0;
    for (let i = 0; i < size; i++) { const bit = (data[(bitPos + i) >> 3] >> ((bitPos + i) & 7)) & 1; code |= bit << i; }
    bitPos += size;
    if (code === clear) { reset(); prev = null; continue; }
    if (code === eoi) break;
    let entry: number[];
    if (code < next) entry = table[code];
    else if (prev) entry = [...prev, prev[0]];
    else throw new Error('bad code');
    out.push(...entry);
    if (prev) { table[next++] = [...prev, entry[0]]; if (next === 1 << size && size < 12) size++; }
    prev = entry;
  }
  return Uint8Array.from(out);
}

function parse(g: Uint8Array) {
  expect(String.fromCharCode(...g.slice(0, 6))).toBe('GIF89a');
  const w = g[6] | (g[7] << 8), h = g[8] | (g[9] << 8);
  const packed = g[10];
  let p = 13;
  const palette: number[][] = [];
  if (packed & 0x80) { const n = 1 << ((packed & 7) + 1); for (let i = 0; i < n; i++) palette.push([g[p + i * 3], g[p + i * 3 + 1], g[p + i * 3 + 2]]); p += n * 3; }
  const frames: { pixels: Uint8ClampedArray; delay: number }[] = [];
  const canvas = new Uint8ClampedArray(w * h * 4);
  let loop = false, delay = 0;
  while (g[p] !== 0x3b) {
    if (g[p] === 0x21) {
      const label = g[p + 1]; p += 2;
      if (label === 0xf9) delay = g[p + 2] | (g[p + 3] << 8);
      if (label === 0xff) loop = true;
      while (g[p] !== 0) p += g[p] + 1;
      p += 1;
    } else if (g[p] === 0x2c) {
      const x0 = g[p + 1] | (g[p + 2] << 8), y0 = g[p + 3] | (g[p + 4] << 8), fw = g[p + 5] | (g[p + 6] << 8), fh = g[p + 7] | (g[p + 8] << 8);
      p += 10;
      const minCode = g[p++];
      const bytes: number[] = [];
      while (g[p] !== 0) { for (let i = 0; i < g[p]; i++) bytes.push(g[p + 1 + i]); p += g[p] + 1; }
      p += 1;
      const idx = lzwDecode(Uint8Array.from(bytes), minCode, fw * fh);
      expect(idx.length).toBe(fw * fh);
      for (let y = 0; y < fh; y++) for (let x = 0; x < fw; x++) { const c = palette[idx[y * fw + x]]; const o = ((y0 + y) * w + x0 + x) * 4; canvas[o] = c[0]; canvas[o + 1] = c[1]; canvas[o + 2] = c[2]; canvas[o + 3] = 255; }
      frames.push({ pixels: canvas.slice(), delay });
    } else throw new Error(`unexpected byte ${g[p]} at ${p}`);
  }
  return { w, h, frames, loop };
}

function frame(w: number, h: number, f: (x: number, y: number) => number[]): GifFrame {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const [r, g, b] = f(x, y); const i = (y * w + x) * 4; data.set([r, g, b, 255], i); }
  return { width: w, height: h, data };
}
function rng(seed: number) { return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; }

describe('GIF encoder', () => {
  it('keeps colours exactly when there are 256 or fewer, and only stores the changed area', () => {
    const frames = [0, 1, 2, 3].map((t) => frame(40, 30, (x, y) => (x >= 5 + t * 6 && x < 15 + t * 6 && y >= 8 && y < 20 ? [255, 0, 0] : [10, 20, 30])));
    const gif = encodeGif(frames, { delayMs: 100 });
    const d = parse(gif);
    expect([d.w, d.h, d.frames.length, d.loop]).toEqual([40, 30, 4, true]);
    d.frames.forEach((f, i) => { expect(Array.from(f.pixels)).toEqual(Array.from(frames[i].data)); expect(f.delay).toBe(10); });
    const single = encodeGif([frames[0]], { delayMs: 100 }).length;
    expect(gif.length).toBeLessThan(single * 4);
  });
  it('survives long data that fills and resets the code table', () => {
    const r = rng(7);
    const pal = Array.from({ length: 200 }, () => [Math.floor(r() * 256), Math.floor(r() * 256), Math.floor(r() * 256)]);
    const frames = [0, 1].map(() => frame(120, 90, () => pal[Math.floor(r() * 200)]));
    const d = parse(encodeGif(frames, { delayMs: 50, loop: false }));
    expect(d.loop).toBe(false);
    d.frames.forEach((f, i) => expect(Array.from(f.pixels)).toEqual(Array.from(frames[i].data)));
  });
  it('reduces a smooth picture to 256 colours without large errors', () => {
    const f = frame(64, 48, (x, y) => [x * 4, y * 5, (x + y) * 2]);
    const d = parse(encodeGif([f], { delayMs: 100 }));
    let worst = 0;
    for (let i = 0; i < f.data.length; i += 4) for (let c = 0; c < 3; c++) worst = Math.max(worst, Math.abs(d.frames[0].pixels[i + c] - f.data[i + c]));
    expect(worst).toBeLessThan(40);
  });
  it('handles identical frames, tiny images and enforces limits', () => {
    const f = frame(1, 1, () => [1, 2, 3]);
    const d = parse(encodeGif([f, f, f], { delayMs: 30 }));
    expect(d.frames).toHaveLength(3);
    expect(() => encodeGif([], { delayMs: 10 })).toThrow();
    expect(() => encodeGif([f, frame(2, 2, () => [0, 0, 0])], { delayMs: 10 })).toThrow();
  });
  it('round-trips a short LZW stream', () => {
    const input = Uint8Array.from([1, 1, 1, 1, 1, 2, 2, 2, 2, 2]);
    expect(Array.from(lzwDecode(lzwEncode(input, 2), 2, 10))).toEqual(Array.from(input));
  });
});
