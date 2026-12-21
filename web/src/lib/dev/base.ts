const DIGITS = '0123456789abcdefghijklmnopqrstuvwxyz';

export type BaseParse = { ok: true; value: bigint } | { ok: false; error: string };

/** Reads a whole number written in base 2 to 36. Allows a minus sign, 0x/0b/0o prefixes, spaces and underscores. */
export function parseInBase(text: string, base: number): BaseParse {
  if (!Number.isInteger(base) || base < 2 || base > 36) return { ok: false, error: 'The base must be a whole number from 2 to 36.' };
  let s = text.trim().replace(/[\s_]/g, '').toLowerCase();
  if (!s) return { ok: false, error: 'Type a number to convert.' };
  let neg = false;
  if (s[0] === '-' || s[0] === '+') { neg = s[0] === '-'; s = s.slice(1); }
  const prefix = { 16: '0x', 2: '0b', 8: '0o' }[base as 16 | 2 | 8];
  if (prefix && s.startsWith(prefix)) s = s.slice(prefix.length);
  if (!s) return { ok: false, error: 'Type a number to convert.' };
  let v = 0n;
  const b = BigInt(base);
  for (const ch of s) {
    const d = DIGITS.indexOf(ch);
    if (d < 0 || d >= base) return { ok: false, error: `"${ch}" is not a valid base ${base} digit.` };
    v = v * b + BigInt(d);
  }
  if (s.length > 2000) return { ok: false, error: 'That number is too long.' };
  return { ok: true, value: neg ? -v : v };
}

export function toBase(value: bigint, base: number): string {
  if (value === 0n) return '0';
  const neg = value < 0n;
  let v = neg ? -value : value;
  const b = BigInt(base);
  let out = '';
  while (v > 0n) { out = DIGITS[Number(v % b)] + out; v /= b; }
  return (neg ? '-' : '') + out;
}

/** Groups digits for reading: binary in fours, hex in fours, decimal in threes. */
export function group(s: string, base: number): string {
  const size = base === 2 || base === 16 ? 4 : base === 10 ? 3 : 0;
  if (!size) return s;
  const neg = s.startsWith('-');
  const body = neg ? s.slice(1) : s;
  const parts: string[] = [];
  for (let end = body.length; end > 0; end -= size) parts.unshift(body.slice(Math.max(0, end - size), end));
  return (neg ? '-' : '') + parts.join(base === 10 ? ',' : ' ');
}
