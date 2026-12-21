const TABLE: [number, string][] = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];

export function toRoman(n: number): string | null {
  if (!Number.isInteger(n) || n < 1 || n > 3999) return null;
  let out = '';
  for (const [v, s] of TABLE) while (n >= v) { out += s; n -= v; }
  return out;
}

/** Reads a Roman numeral. Only the standard written form is accepted, so IIII or VX return null. */
export function fromRoman(text: string): number | null {
  const s = text.trim().toUpperCase();
  if (!/^[IVXLCDM]+$/.test(s)) return null;
  const val: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  let total = 0;
  for (let i = 0; i < s.length; i++) total += val[s[i]] < (val[s[i + 1]] ?? 0) ? -val[s[i]] : val[s[i]];
  return toRoman(total) === s ? total : null;
}

export type RomanResult = { ok: true; value: string; direction: 'to-roman' | 'to-number' } | { ok: false; error: string };

/** Works out which way to convert from what was typed. */
export function convertRoman(input: string): RomanResult {
  const s = input.trim().replace(/,/g, '');
  if (!s) return { ok: false, error: 'Type a number from 1 to 3999, or a Roman numeral such as XIV.' };
  if (/^\d+$/.test(s)) {
    const r = toRoman(Number(s));
    return r ? { ok: true, value: r, direction: 'to-roman' } : { ok: false, error: 'Roman numerals here run from 1 to 3999.' };
  }
  const n = fromRoman(s);
  return n ? { ok: true, value: String(n), direction: 'to-number' } : { ok: false, error: 'That is not a valid Roman numeral. Use I, V, X, L, C, D and M in the standard form, such as XIV.' };
}
