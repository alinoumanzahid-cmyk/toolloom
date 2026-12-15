/** Builds a version 4 UUID from 16 random bytes by setting the version and variant bits (RFC 9562). */
export function uuidFromBytes(bytes: Uint8Array): string {
  if (bytes.length !== 16) throw new Error('A UUID needs 16 bytes');
  const b = Uint8Array.from(bytes);
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}
export function formatUuid(u: string, o: { uppercase: boolean; hyphens: boolean }): string {
  let s = o.hyphens ? u : u.replace(/-/g, '');
  if (o.uppercase) s = s.toUpperCase();
  return s;
}
export const MAX_UUIDS = 1000;
export function generateUuids(count: number, o: { uppercase: boolean; hyphens: boolean }): string[] {
  const n = Math.min(MAX_UUIDS, Math.max(1, Math.floor(count) || 1));
  return Array.from({ length: n }, () => formatUuid(uuidFromBytes(crypto.getRandomValues(new Uint8Array(16))), o));
}

// ---------- Random numbers ----------
export const RANDOM_LIMIT = 1_000_000_000;
export const RANDOM_MAX_COUNT = 1000;

export function validateRandom(min: number, max: number, count: number, unique: boolean): string | null {
  if (![min, max, count].every(Number.isFinite) || !Number.isInteger(min) || !Number.isInteger(max)) return 'Enter whole numbers for the smallest and largest value.';
  if (Math.abs(min) > RANDOM_LIMIT || Math.abs(max) > RANDOM_LIMIT) return 'Use numbers between -1,000,000,000 and 1,000,000,000.';
  if (min > max) return 'The smallest value must not be larger than the largest value.';
  if (!Number.isInteger(count) || count < 1 || count > RANDOM_MAX_COUNT) return `Ask for between 1 and ${RANDOM_MAX_COUNT} numbers.`;
  if (unique && count > max - min + 1) return `There are only ${(max - min + 1).toLocaleString('en-US')} different numbers in that range, so ${count} unique numbers are not possible.`;
  return null;
}

/** Random whole number from 0 to n - 1 with no bias (values that would favour small numbers are thrown away). */
export function randomBelow(n: number, fill: (a: Uint32Array) => void = (a) => { crypto.getRandomValues(a); }): number {
  if (n <= 1) return 0;
  const buf = new Uint32Array(1);
  const limit = Math.floor(0x100000000 / n) * n;
  do { fill(buf); } while (buf[0] >= limit);
  return buf[0] % n;
}

export function randomIntegers(min: number, max: number, count: number, unique: boolean, below: (n: number) => number = randomBelow): number[] {
  const size = max - min + 1;
  if (!unique) return Array.from({ length: count }, () => min + below(size));
  // Partial shuffle on a sparse map, so a huge range does not need a huge list.
  const swapped = new Map<number, number>();
  const at = (k: number) => swapped.get(k) ?? k;
  const out: number[] = [];
  for (let k = 0; k < count; k++) {
    const j = k + below(size - k);
    const vj = at(j);
    swapped.set(j, at(k));
    out.push(min + vj);
  }
  return out;
}
