export const SETS = {
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  numbers: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{};:,.<>?',
} as const;

export const AMBIGUOUS = 'Il1O0';
export const MIN_LENGTH = 4;
export const MAX_LENGTH = 128;

export type PasswordOptions = { lowercase: boolean; uppercase: boolean; numbers: boolean; symbols: boolean; excludeAmbiguous: boolean };

/** Returns the groups of characters that are switched on, in a fixed order. */
export function activeSets(o: PasswordOptions): string[] {
  const keys = ['lowercase', 'uppercase', 'numbers', 'symbols'] as const;
  return keys
    .filter((k) => o[k])
    .map((k) => (o.excludeAmbiguous ? [...SETS[k]].filter((c) => !AMBIGUOUS.includes(c)).join('') : SETS[k]));
}

export function buildCharset(o: PasswordOptions): string {
  return activeSets(o).join('');
}

/** Estimated strength in bits, rounded to one decimal place. */
export function entropyBits(length: number, poolSize: number): number {
  if (poolSize <= 1) return 0;
  return Math.floor(length * Math.log2(poolSize) * 10 + 0.5) / 10;
}

export function strengthLabel(bits: number): 'Weak' | 'Fair' | 'Good' | 'Strong' {
  return bits < 40 ? 'Weak' : bits < 60 ? 'Fair' : bits < 80 ? 'Good' : 'Strong';
}

export type RandomInt = (maxExclusive: number) => number;

/** Unbiased random integer in [0, max) from the browser's secure random generator. */
export const secureRandomInt: RandomInt = (max) => {
  const limit = Math.floor(0x100000000 / max) * max;
  const buf = new Uint32Array(1);
  do crypto.getRandomValues(buf); while (buf[0] >= limit);
  return buf[0] % max;
};

export function generatePassword(length: number, o: PasswordOptions, rand: RandomInt = secureRandomInt): string {
  const sets = activeSets(o).filter((s) => s.length > 0);
  if (sets.length === 0) return '';
  const len = Math.min(MAX_LENGTH, Math.max(sets.length, Math.floor(length)));
  const pool = sets.join('');
  const chars: string[] = sets.map((s) => s[rand(s.length)]);
  while (chars.length < len) chars.push(pool[rand(pool.length)]);
  for (let i = chars.length - 1; i > 0; i--) {
    const j = rand(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join('');
}
