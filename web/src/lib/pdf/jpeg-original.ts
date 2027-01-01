/**
 * Prepares a JPG so its picture data can go into a PDF untouched. Camera details
 * (including location) and extra trailing pictures are left out; the colour profile is kept.
 */
export type OriginalJpeg = { jpeg: Uint8Array; width: number; height: number; components: 1 | 3; orientation: number; icc?: Uint8Array };

const text = (b: Uint8Array, at: number, n: number) => String.fromCharCode(...b.subarray(at, at + n));

/** The EXIF "which way up" value, 1 to 8, from an APP1 segment body. */
function exifOrientation(s: Uint8Array): number | null {
  if (text(s, 0, 6) !== 'Exif\0\0' || s.length < 14) return null;
  const v = new DataView(s.buffer, s.byteOffset + 6, s.length - 6);
  const little = v.getUint16(0) === 0x4949;
  const dir = v.getUint32(4, little);
  if (dir + 2 > v.byteLength) return null;
  const count = v.getUint16(dir, little);
  for (let i = 0; i < count; i++) {
    const at = dir + 2 + i * 12;
    if (at + 10 > v.byteLength) break;
    if (v.getUint16(at, little) === 0x0112) {
      const o = v.getUint16(at + 8, little);
      return o >= 1 && o <= 8 ? o : null;
    }
  }
  return null;
}

function join(parts: Uint8Array[]): Uint8Array {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) { out.set(p, at); at += p.length; }
  return out;
}

/** Returns null for anything a PDF cannot show as it is (CMYK, 12-bit, damaged), so the caller can re-encode. */
export function originalJpeg(b: Uint8Array): OriginalJpeg | null {
  if (b[0] !== 0xff || b[1] !== 0xd8) return null;
  const keep: Uint8Array[] = [b.subarray(0, 2)];
  const profile: [number, Uint8Array][] = [];
  let width = 0, height = 0, components = 0, orientation = 1, i = 2;
  while (i + 1 < b.length) {
    if (b[i] !== 0xff) return null;
    const marker = b[i + 1];
    if (marker === 0xff) { i++; continue; }
    if (marker === 0xd9) {
      if (!width || !height || (components !== 1 && components !== 3)) return null;
      keep.push(b.subarray(i, i + 2));
      const icc = join(profile.sort((x, y) => x[0] - y[0]).map(([, part]) => part));
      const matches = icc.length > 128 && text(icc, 16, 4) === (components === 1 ? 'GRAY' : 'RGB ');
      return { jpeg: join(keep), width, height, components, orientation, icc: matches ? icc : undefined };
    }
    const end = i + 2 + ((b[i + 2] << 8) | b[i + 3]);
    if (i + 4 > b.length || end > b.length) return null;
    const body = b.subarray(i + 4, end);
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xcc) {
      if (marker > 0xc2 || body[0] !== 8) return null;
      height = (body[1] << 8) | body[2];
      width = (body[3] << 8) | body[4];
      components = body[5];
    }
    if (marker === 0xe1) orientation = exifOrientation(body) ?? orientation;
    if (marker === 0xe2 && text(body, 0, 12) === 'ICC_PROFILE\0') profile.push([body[12], body.subarray(14)]);
    // Keep JFIF (APP0) and Adobe (APP14), which affect colour; drop other app data and comments.
    const drop = (marker >= 0xe1 && marker <= 0xef && marker !== 0xee) || marker === 0xfe;
    let next = end;
    if (marker === 0xda) {
      // Picture data runs until the next real marker (FF00 and restart markers are part of it).
      while (next + 1 < b.length && !(b[next] === 0xff && b[next + 1] !== 0 && (b[next + 1] < 0xd0 || b[next + 1] > 0xd7))) next++;
    }
    if (!drop) keep.push(b.subarray(i, next));
    i = next;
  }
  return null;
}

/** The orientation after one more quarter turn clockwise. */
export const turnRight = (orientation: number) => [6, 7, 8, 5, 2, 3, 4, 1][orientation - 1];

/** True when this orientation swaps width and height. */
export const swapsSides = (orientation: number) => orientation >= 5;

/** PDF matrix placing a stored picture, turned as `orientation` says, into the box x, y, w, h. */
export function imageMatrix(orientation: number, x: number, y: number, w: number, h: number): number[] {
  return [
    [w, 0, 0, h, x, y], [-w, 0, 0, h, x + w, y], [-w, 0, 0, -h, x + w, y + h], [w, 0, 0, -h, x, y + h],
    [0, -h, -w, 0, x + w, y + h], [0, -h, w, 0, x, y + h], [0, h, w, 0, x, y], [0, h, -w, 0, x + w, y],
  ][orientation - 1];
}
