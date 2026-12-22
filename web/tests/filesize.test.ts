import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import * as lib from '@/lib/units/filesize';

const { cases } = JSON.parse(readFileSync('../tools-spec/vectors/file-size-calculator.json', 'utf8')) as { cases: { name: string; input: { fn: keyof typeof lib; args: number[] }; expected: { result: number } }[] };

describe('file size', () => {
  it.each(cases)('$name', ({ input, expected }) => {
    expect((lib[input.fn] as (...a: number[]) => number)(...input.args)).toBeCloseTo(expected.result, 6);
  });
  it('writes sizes and times', () => {
    expect(lib.sizeText(609600000)).toBe('609.6 MB');
    expect(lib.sizeText(1073741824, true)).toBe('1 GiB');
    expect(lib.sizeText(999)).toBe('999 B');
    expect(lib.clockText(3725)).toBe('1:02:05');
    expect(lib.clockText(0.2)).toBe('0:00:01');
  });
});
