import { describe, it, expect } from 'vitest';
import { checkFile } from '@/lib/image/validate';
import { buildZip, crc32, uniqueNames } from '@/lib/zip';
import { computeDimensions } from '@/lib/image/resize-math';

describe('checkFile', () => {
  it('accepts jpeg, png, webp', () => {
    for (const type of ['image/jpeg', 'image/png', 'image/webp'])
      expect(checkFile({ name: 'a', type, size: 10 }).ok).toBe(true);
  });
  it('rejects gif, empty and huge files', () => {
    expect(checkFile({ name: 'a.gif', type: 'image/gif', size: 10 }).ok).toBe(false);
    expect(checkFile({ name: 'a.png', type: 'image/png', size: 0 }).ok).toBe(false);
    expect(checkFile({ name: 'a.png', type: 'image/png', size: 51 * 1024 * 1024 }).ok).toBe(false);
  });
});

describe('zip', () => {
  it('crc32 matches known value', () => expect(crc32(new TextEncoder().encode('123456789'))).toBe(0xcbf43926));
  it('makes duplicate names unique', () =>
    expect(uniqueNames(['a.jpg', 'a.jpg', 'b.png', 'a.jpg'])).toEqual(['a.jpg', 'a (2).jpg', 'b.png', 'a (3).jpg']));
  it('builds a readable archive', () => {
    const zip = buildZip([{ name: 'hi.txt', data: new TextEncoder().encode('hello') }]);
    const v = new DataView(zip.buffer);
    expect(v.getUint32(0, true)).toBe(0x04034b50);
    expect(v.getUint16(8, true)).toBe(0); // stored
    const nameLen = v.getUint16(26, true);
    const size = v.getUint32(18, true);
    const body = zip.slice(30 + nameLen, 30 + nameLen + size);
    expect(new TextDecoder().decode(body)).toBe('hello');
    expect(v.getUint32(14, true)).toBe(crc32(body));
    expect(v.getUint32(zip.length - 22, true)).toBe(0x06054b50);
    expect(v.getUint16(zip.length - 22 + 10, true)).toBe(1);
  });
});

describe('computeDimensions extras', () => {
  it('keeps original when nothing entered', () =>
    expect(computeDimensions({ original: { width: 10, height: 5 }, mode: 'pixels', width: null, height: null, keepAspect: true, percent: 100 })).toEqual({ width: 10, height: 5 }));
});
