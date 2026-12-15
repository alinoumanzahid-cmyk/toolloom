import { describe, it, expect } from 'vitest';
import { CATEGORIES, convertUnit, formatNumber } from '@/lib/units/convert';
import { convertCase, splitWords } from '@/lib/text/case';
import { SETS, generatePassword, secureRandomInt, type PasswordOptions } from '@/lib/security/password';

const ALL: PasswordOptions = { lowercase: true, uppercase: true, numbers: true, symbols: true, excludeAmbiguous: false };

describe('unit converter', () => {
  it('converting there and back returns the start for every pair', () => {
    for (const cat of CATEGORIES) {
      for (const a of cat.units) for (const b of cat.units) {
        const back = convertUnit(cat.id, convertUnit(cat.id, 123.456, a.id, b.id), b.id, a.id);
        expect(back).toBeCloseTo(123.456, 6);
      }
    }
  });
  it('same unit is unchanged and negatives work', () => {
    expect(convertUnit('length', 5, 'km', 'km')).toBe(5);
    expect(convertUnit('temperature', -40, 'F', 'C')).toBe(-40);
    expect(convertUnit('length', -2, 'm', 'cm')).toBe(-200);
  });
  it('throws for an unknown unit', () => expect(() => convertUnit('length', 1, 'zz', 'm')).toThrow());
  it('formats numbers', () => {
    expect(formatNumber(1234.5)).toBe('1,234.5');
    expect(formatNumber(0)).toBe('0');
    expect(formatNumber(1e-9)).toBe('1e-9');
  });
});

describe('case converter', () => {
  it('splits words', () => expect(splitWords('helloWorld_foo-bar baz')).toEqual(['hello', 'world', 'foo', 'bar', 'baz']));
  it('keeps accented letters', () => expect(convertCase('snake', 'Café Crème')).toBe('café_crème'));
  it('title case keeps spacing', () => expect(convertCase('title', '  the end  ')).toBe('  The End  '));
  it('a single small word is still capitalised', () => expect(convertCase('title', 'of')).toBe('Of'));
});

describe('password generator', () => {
  it('has the right length and only allowed characters', () => {
    for (const len of [4, 16, 64, 128]) {
      const p = generatePassword(len, ALL);
      expect(p).toHaveLength(len);
      expect([...p].every((c) => (SETS.lowercase + SETS.uppercase + SETS.numbers + SETS.symbols).includes(c))).toBe(true);
    }
  });
  it('always contains each selected type', () => {
    for (let i = 0; i < 200; i++) {
      const p = generatePassword(4, ALL);
      expect(/[a-z]/.test(p) && /[A-Z]/.test(p) && /[0-9]/.test(p) && /[^a-zA-Z0-9]/.test(p)).toBe(true);
    }
  });
  it('respects exclusions and single types', () => {
    const p = generatePassword(100, { ...ALL, symbols: false, excludeAmbiguous: true });
    expect(/[Il1O0\W]/.test(p)).toBe(false);
    expect(/^[0-9]+$/.test(generatePassword(20, { lowercase: false, uppercase: false, numbers: true, symbols: false, excludeAmbiguous: false }))).toBe(true);
  });
  it('returns empty when nothing is selected', () => {
    expect(generatePassword(12, { lowercase: false, uppercase: false, numbers: false, symbols: false, excludeAmbiguous: false })).toBe('');
  });
  it('is deterministic with an injected random source', () => {
    const seq = () => { let n = 0; return (m: number) => n++ % m; };
    expect(generatePassword(10, ALL, seq())).toBe(generatePassword(10, ALL, seq()));
  });
  it('secure random is in range and not constant', () => {
    const seen = new Set<number>();
    for (let i = 0; i < 500; i++) { const n = secureRandomInt(10); expect(n).toBeGreaterThanOrEqual(0); expect(n).toBeLessThan(10); seen.add(n); }
    expect(seen.size).toBe(10);
  });
  it('two passwords differ', () => expect(generatePassword(24, ALL)).not.toBe(generatePassword(24, ALL)));
});
