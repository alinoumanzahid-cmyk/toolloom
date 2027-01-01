import { describe, expect, it } from 'vitest';
import { imageMatrix, originalJpeg, turnRight } from '@/lib/pdf/jpeg-original';
import { JPEG_CMYK, JPEG_GRAY, JPEG_RGB, bytes } from './fixtures-jpeg';

/** An EXIF segment holding only the orientation value. */
const exif = (o: number) => Uint8Array.from([0xff, 0xe1, 0, 34, ...Buffer.from('Exif\0\0'), 0x4d, 0x4d, 0, 42, 0, 0, 0, 8, 0, 1, 0x01, 0x12, 0, 3, 0, 0, 0, 1, 0, o, 0, 0, 0, 0, 0, 0]);
const withExtra = (jpeg: Uint8Array, extra: Uint8Array) => Uint8Array.from([...jpeg.subarray(0, 2), ...extra, ...jpeg.subarray(2)]);

describe('keeping the original JPG', () => {
  it('keeps the picture data exactly and reads its size', () => {
    const src = bytes(JPEG_RGB);
    const out = originalJpeg(src)!;
    expect(out).toMatchObject({ width: 64, height: 48, components: 3, orientation: 1 });
    expect(Buffer.from(out.jpeg)).toEqual(Buffer.from(src));
    expect(originalJpeg(bytes(JPEG_GRAY))!.components).toBe(1);
  });
  it('reads which way up, then removes camera details and trailing data', () => {
    const src = bytes(JPEG_RGB);
    const out = originalJpeg(Uint8Array.from([...withExtra(src, exif(6)), 0xff, 0xd8, 1, 2, 3]))!;
    expect(out.orientation).toBe(6);
    expect(Buffer.from(out.jpeg)).toEqual(Buffer.from(src));
  });
  it('refuses what a PDF cannot show as it is', () => {
    expect(originalJpeg(bytes(JPEG_CMYK))).toBeNull();
    expect(originalJpeg(Uint8Array.of(0xff, 0xd8, 0xff, 0xd9))).toBeNull();
    expect(originalJpeg(bytes(JPEG_RGB).subarray(0, 200))).toBeNull();
  });
  it('turns in quarter steps and comes back', () => {
    for (let o = 1; o <= 8; o++) expect(turnRight(turnRight(turnRight(turnRight(o))))).toBe(o);
    expect([1, 6, 3, 8].map(turnRight)).toEqual([6, 3, 8, 1]);
  });
  it('places the stored top left corner correctly for every orientation', () => {
    // Stored top left is (0,1) in the unit square. Where it must appear in a 4 x 2 box at (0,0).
    const expected = [[0, 2], [4, 2], [4, 0], [0, 0], [0, 2], [4, 2], [4, 0], [0, 0]];
    for (let o = 1; o <= 8; o++) {
      const [, , c, d, e, f] = imageMatrix(o, 0, 0, 4, 2);
      expect([c + e, d + f], `orientation ${o}`).toEqual(expected[o - 1]);
    }
  });
});
