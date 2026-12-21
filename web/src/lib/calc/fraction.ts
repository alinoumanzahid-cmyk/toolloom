export type Fraction = { n: number; d: number };
export type Op = '+' | '-' | '×' | '÷';

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const SAFE = Number.MAX_SAFE_INTEGER;

export function simplify(n: number, d: number): Fraction {
  const g = gcd(n, d) || 1;
  const s = d < 0 ? -1 : 1;
  return { n: (s * n) / g, d: (s * d) / g };
}

export type ParsedFraction = { ok: true; value: Fraction } | { ok: false; error: string };

/** Reads 3/4, -2/5, 1 1/2, 7 or 0.75. */
export function parseFraction(text: string): ParsedFraction {
  const t = text.trim();
  if (!t) return { ok: false, error: 'Enter a number or fraction.' };
  let m = /^(-)?(\d+)\s+(\d+)\s*\/\s*(\d+)$/.exec(t);
  if (m) {
    const d = Number(m[4]);
    if (d === 0) return { ok: false, error: 'A fraction cannot have 0 on the bottom.' };
    const n = Number(m[2]) * d + Number(m[3]);
    return { ok: true, value: simplify(m[1] ? -n : n, d) };
  }
  m = /^(-?\d+)\s*\/\s*(\d+)$/.exec(t);
  if (m) {
    if (Number(m[2]) === 0) return { ok: false, error: 'A fraction cannot have 0 on the bottom.' };
    return { ok: true, value: simplify(Number(m[1]), Number(m[2])) };
  }
  m = /^(-?)(\d*)\.(\d+)$/.exec(t) ?? /^(-?)(\d+)()$/.exec(t);
  if (m && (m[2] || m[3])) {
    const frac = m[3] ?? '';
    if (frac.length > 9) return { ok: false, error: 'Use at most 9 digits after the decimal point.' };
    const d = 10 ** frac.length;
    const n = Number(`${m[2] || '0'}${frac}`);
    return { ok: true, value: simplify(m[1] ? -n : n, d) };
  }
  return { ok: false, error: `"${t}" is not a fraction. Try 3/4, 1 1/2 or 0.75.` };
}

export type FractionResult = { ok: true; fraction: string; mixed: string | null; decimal: number } | { ok: false; error: string };

export const show = (f: Fraction): string => (f.d === 1 ? String(f.n) : `${f.n}/${f.d}`);

export function calculate(a: Fraction, op: Op, b: Fraction): FractionResult {
  let n: number, d: number;
  if (op === '+') { n = a.n * b.d + b.n * a.d; d = a.d * b.d; }
  else if (op === '-') { n = a.n * b.d - b.n * a.d; d = a.d * b.d; }
  else if (op === '×') { n = a.n * b.n; d = a.d * b.d; }
  else {
    if (b.n === 0) return { ok: false, error: 'You cannot divide by zero.' };
    n = a.n * b.d; d = a.d * b.n;
  }
  if (Math.abs(n) > SAFE || Math.abs(d) > SAFE) return { ok: false, error: 'The numbers are too large for this calculator.' };
  const r = simplify(n, d);
  const whole = Math.trunc(r.n / r.d);
  const rest = Math.abs(r.n) % r.d;
  return { ok: true, fraction: show(r), mixed: r.d !== 1 && whole !== 0 && rest !== 0 ? `${whole} ${rest}/${r.d}` : null, decimal: r.n / r.d };
}
