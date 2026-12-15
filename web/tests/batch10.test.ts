import { describe, it, expect } from 'vitest';
import { dominantColors, hexToRgb, rgbToHex, rgbToHsl } from '@/lib/image/color';
import { base64Length, bytesToBase64, cssBackground, dataUri, htmlImgTag } from '@/lib/image/base64';
import { rotatedSize, turn } from '@/lib/image/rotate';

const px = (...cols: [number, number, number, number][]) => Uint8ClampedArray.from(cols.flat());
const many = (c: [number, number, number, number], n: number) => Array.from({ length: n }, () => c);

describe('colour maths', () => {
  it('hex round trips and accepts short hex', () => {
    expect(rgbToHex({ r: 0, g: 128, b: 255 })).toBe('#0080FF');
    expect(hexToRgb('#0080ff')).toEqual({ r: 0, g: 128, b: 255 });
    expect(hexToRgb('f80')).toEqual({ r: 255, g: 136, b: 0 });
    expect(hexToRgb('#12')).toBeNull();
    expect(hexToRgb('zzzzzz')).toBeNull();
  });
  it('greys have no hue or saturation', () => expect(rgbToHsl({ r: 128, g: 128, b: 128 })).toEqual({ h: 0, s: 0, l: 50 }));
  it('red wraps to hue 0, not 360', () => expect(rgbToHsl({ r: 255, g: 0, b: 0 }).h).toBe(0));
});

describe('dominant colours', () => {
  it('ranks by how common they are and skips near duplicates', () => {
    const data = px(...many([250, 0, 0, 255], 50), ...many([255, 10, 5, 255], 30), ...many([0, 0, 250, 255], 40), ...many([0, 250, 0, 255], 10));
    const out = dominantColors(data, 3).map(rgbToHex);
    expect(out).toHaveLength(3);
    expect(out[0]).toMatch(/^#F[0-9A-F]0[0-9A-F]0[0-9A-F]$/);
    expect(out[1]).toBe('#0000FA');
    expect(out[2]).toBe('#00FA00');
  });
  it('ignores see-through pixels and handles empty data', () => {
    expect(dominantColors(px(...many([255, 0, 0, 0], 20)), 3)).toEqual([]);
    expect(dominantColors(new Uint8ClampedArray(0), 3)).toEqual([]);
  });
});

describe('base64 helpers', () => {
  it('handles large inputs without stack overflow', () => {
    const big = new Uint8Array(3_000_000).fill(7);
    const b = bytesToBase64(big);
    expect(b).toHaveLength(base64Length(big.length));
    expect(atob(b.slice(0, 8))).toHaveLength(6);
  });
  it('builds the paste-ready snippets', () => {
    const uri = dataUri('image/png', 'QUJD');
    expect(uri).toBe('data:image/png;base64,QUJD');
    expect(htmlImgTag(uri)).toBe('<img src="data:image/png;base64,QUJD" alt="">');
    expect(cssBackground(uri)).toBe('background-image: url("data:image/png;base64,QUJD");');
  });
});

describe('rotation', () => {
  it('four turns are a full circle and turn directions undo each other', () => {
    let r = 0 as 0 | 90 | 180 | 270;
    for (let i = 0; i < 4; i++) r = turn(r, 90);
    expect(r).toBe(0);
    expect(turn(turn(90, 90), -90)).toBe(90);
  });
  it('swaps the size only on quarter turns', () => {
    expect(rotatedSize(5, 3, 180)).toEqual({ width: 5, height: 3 });
    expect(rotatedSize(5, 3, 270)).toEqual({ width: 3, height: 5 });
  });
});
