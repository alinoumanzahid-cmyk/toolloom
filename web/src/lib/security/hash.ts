// Hashing runs on the device with the browser's own Web Crypto. MD5 is left out on purpose: it is not available there and is broken for security.
export const ALGORITHMS = ['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512'] as const;
export type Algorithm = (typeof ALGORITHMS)[number];

export const toHex = (buf: ArrayBuffer): string => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');

export async function digest(data: string | Uint8Array, algorithm: Algorithm): Promise<string> {
  const bytes = typeof data === 'string' ? new TextEncoder().encode(data) : data;
  return toHex(await crypto.subtle.digest(algorithm, bytes as BufferSource));
}

/** Compares two hashes the way people paste them: ignoring case, spaces and a trailing newline. */
export const sameHash = (a: string, b: string): boolean => {
  const n = (s: string) => s.replace(/\s+/g, '').toLowerCase();
  return n(a) !== '' && n(a) === n(b);
};
