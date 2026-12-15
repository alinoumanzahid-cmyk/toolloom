// A small GIF89a writer. No dependencies.
// Colours: if the frames use 256 colours or fewer they are kept exactly, otherwise a 256-colour palette is chosen by median cut.
// Each frame after the first only stores the rectangle that changed, which keeps the file small.

export type GifFrame = { width: number; height: number; data: Uint8ClampedArray | Uint8Array }; // RGBA, no transparency expected
export type GifOptions = { delayMs: number; loop?: boolean };

type Palette = { colors: number[]; lookup: (r: number, g: number, b: number) => number };

function exactPalette(frames: GifFrame[]): number[] | null {
  const seen = new Map<number, number>();
  for (const f of frames) {
    const d = f.data;
    for (let i = 0; i < d.length; i += 4) {
      const k = (d[i] << 16) | (d[i + 1] << 8) | d[i + 2];
      if (!seen.has(k)) { seen.set(k, seen.size); if (seen.size > 256) return null; }
    }
  }
  return [...seen.keys()];
}

function medianCut(frames: GifFrame[]): number[] {
  // Histogram of 15-bit colours (5 bits per channel), sampled across all frames.
  const hist = new Uint32Array(32768);
  for (const f of frames) {
    const d = f.data;
    const step = Math.max(1, Math.floor(d.length / 4 / 60000)) * 4; // look at up to about 60,000 pixels per frame
    for (let i = 0; i < d.length; i += step) hist[((d[i] >> 3) << 10) | ((d[i + 1] >> 3) << 5) | (d[i + 2] >> 3)]++;
  }
  type Box = { keys: number[] };
  const keys: number[] = [];
  for (let k = 0; k < 32768; k++) if (hist[k] > 0) keys.push(k);
  const ch = (k: number, c: number) => (c === 0 ? k >> 10 : c === 1 ? (k >> 5) & 31 : k & 31);
  let boxes: Box[] = [{ keys }];
  while (boxes.length < 256) {
    let bi = -1, best = 0, bc = 0;
    boxes.forEach((b, i) => {
      if (b.keys.length < 2) return;
      for (let c = 0; c < 3; c++) {
        let lo = 31, hi = 0;
        for (const k of b.keys) { const v = ch(k, c); if (v < lo) lo = v; if (v > hi) hi = v; }
        let pop = 0; for (const k of b.keys) pop += hist[k];
        const score = (hi - lo) * Math.sqrt(pop);
        if (score > best) { best = score; bi = i; bc = c; }
      }
    });
    if (bi < 0) break;
    const b = boxes[bi];
    b.keys.sort((x, y) => ch(x, bc) - ch(y, bc));
    let pop = 0; for (const k of b.keys) pop += hist[k];
    let acc = 0, cut = 1;
    for (let i = 0; i < b.keys.length - 1; i++) { acc += hist[b.keys[i]]; if (acc >= pop / 2) { cut = i + 1; break; } cut = i + 1; }
    boxes.splice(bi, 1, { keys: b.keys.slice(0, cut) }, { keys: b.keys.slice(cut) });
  }
  boxes = boxes.filter((b) => b.keys.length > 0);
  return boxes.map((b) => {
    let r = 0, g = 0, bl = 0, n = 0;
    for (const k of b.keys) { const w = hist[k]; r += (k >> 10) * w; g += ((k >> 5) & 31) * w; bl += (k & 31) * w; n += w; }
    const to8 = (v: number) => { const x = Math.round(v / n); return (x << 3) | (x >> 2); };
    return (to8(r) << 16) | (to8(g) << 8) | to8(bl);
  });
}

function buildPalette(frames: GifFrame[]): Palette {
  const exact = exactPalette(frames);
  const colors = exact ?? medianCut(frames);
  if (exact) {
    const map = new Map(colors.map((c, i) => [c, i]));
    return { colors, lookup: (r, g, b) => map.get((r << 16) | (g << 8) | b) ?? 0 };
  }
  const cache = new Int16Array(32768).fill(-1);
  const pr = colors.map((c) => c >> 16), pg = colors.map((c) => (c >> 8) & 255), pb = colors.map((c) => c & 255);
  return {
    colors,
    lookup: (r, g, b) => {
      const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
      let v = cache[key];
      if (v >= 0) return v;
      const rr = (r & 0xf8) | 4, gg = (g & 0xf8) | 4, bb = (b & 0xf8) | 4; // middle of the 5-bit cell
      let bestD = Infinity; v = 0;
      for (let i = 0; i < colors.length; i++) {
        const dr = pr[i] - rr, dg = pg[i] - gg, db = pb[i] - bb;
        const d = dr * dr * 2 + dg * dg * 4 + db * db * 3; // eyes notice green most
        if (d < bestD) { bestD = d; v = i; }
      }
      cache[key] = v;
      return v;
    },
  };
}

export function lzwEncode(indices: Uint8Array, minCodeSize: number): Uint8Array {
  const out: number[] = [];
  let cur = 0, bits = 0;
  const emit = (code: number, size: number) => {
    cur |= code << bits; bits += size;
    while (bits >= 8) { out.push(cur & 255); cur >>>= 8; bits -= 8; }
  };
  const clear = 1 << minCodeSize, eoi = clear + 1;
  let size = minCodeSize + 1, next = eoi + 1;
  let dict = new Map<number, number>();
  emit(clear, size);
  let prefix = indices[0];
  for (let i = 1; i < indices.length; i++) {
    const c = indices[i];
    const key = prefix * 256 + c;
    const hit = dict.get(key);
    if (hit !== undefined) { prefix = hit; continue; }
    emit(prefix, size);
    if (next < 4096) {
      dict.set(key, next++);
      if (next - 1 === (1 << size) && size < 12) size++;
    } else {
      emit(clear, size);
      dict = new Map(); size = minCodeSize + 1; next = eoi + 1;
    }
    prefix = c;
  }
  emit(prefix, size);
  emit(eoi, size);
  if (bits > 0) out.push(cur & 255);
  return Uint8Array.from(out);
}

export function encodeGif(frames: GifFrame[], o: GifOptions): Uint8Array {
  if (frames.length === 0) throw new Error('No frames.');
  const { width: W, height: H } = frames[0];
  if (frames.some((f) => f.width !== W || f.height !== H)) throw new Error('All frames must be the same size.');
  if (W < 1 || H < 1 || W > 65535 || H > 65535) throw new Error('Bad size.');
  const pal = buildPalette(frames);
  let bitsPerColor = 1;
  while (1 << bitsPerColor < pal.colors.length) bitsPerColor++;
  bitsPerColor = Math.max(bitsPerColor, 2);
  const out: number[] = [];
  const u16 = (v: number) => out.push(v & 255, (v >> 8) & 255);
  out.push(...[...'GIF89a'].map((c) => c.charCodeAt(0)));
  u16(W); u16(H);
  out.push(0x80 | 0x70 | (bitsPerColor - 1), 0, 0); // global colour table, 8 bits of colour resolution
  for (let i = 0; i < 1 << bitsPerColor; i++) { const c = pal.colors[i] ?? 0; out.push((c >> 16) & 255, (c >> 8) & 255, c & 255); }
  if (o.loop !== false) out.push(0x21, 0xff, 11, ...[...'NETSCAPE2.0'].map((c) => c.charCodeAt(0)), 3, 1, 0, 0, 0);
  const delay = Math.max(2, Math.round(o.delayMs / 10));
  let prev: Uint8Array | null = null;
  for (const f of frames) {
    const idx = new Uint8Array(W * H);
    for (let p = 0, i = 0; p < idx.length; p++, i += 4) idx[p] = pal.lookup(f.data[i], f.data[i + 1], f.data[i + 2]);
    let x0 = 0, y0 = 0, x1 = W - 1, y1 = H - 1;
    if (prev) {
      x0 = W; y0 = H; x1 = -1; y1 = -1;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (idx[y * W + x] !== prev[y * W + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x1 < 0) { x0 = 0; y0 = 0; x1 = 0; y1 = 0; } // nothing changed: store one pixel so the delay still counts
    }
    const w = x1 - x0 + 1, h = y1 - y0 + 1;
    const sub = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) sub.set(idx.subarray((y0 + y) * W + x0, (y0 + y) * W + x0 + w), y * w);
    out.push(0x21, 0xf9, 4, 0x04, delay & 255, (delay >> 8) & 255, 0, 0); // do not dispose, no transparency
    out.push(0x2c); u16(x0); u16(y0); u16(w); u16(h); out.push(0);
    const minCode = Math.max(2, bitsPerColor);
    out.push(minCode);
    const data = lzwEncode(sub, minCode);
    for (let i = 0; i < data.length; i += 255) { const n = Math.min(255, data.length - i); out.push(n); for (let j = 0; j < n; j++) out.push(data[i + j]); }
    out.push(0);
    prev = idx;
  }
  out.push(0x3b);
  return Uint8Array.from(out);
}
