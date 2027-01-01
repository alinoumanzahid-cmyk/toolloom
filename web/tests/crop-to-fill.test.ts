import { describe, expect, it } from 'vitest';
import { coverRect } from '@/lib/image/resize-math';

describe('crop to fill', () => {
  it('takes the centred part with the shape of the target', () => {
    expect(coverRect({ width: 4000, height: 3000 }, { width: 1080, height: 1080 })).toEqual({ x: 500, y: 0, width: 3000, height: 3000 });
    expect(coverRect({ width: 300, height: 600 }, { width: 1280, height: 720 })).toEqual({ x: 0, y: 215.625, width: 300, height: 168.75 });
    expect(coverRect({ width: 500, height: 500 }, { width: 400, height: 400 })).toEqual({ x: 0, y: 0, width: 500, height: 500 });
  });
});
