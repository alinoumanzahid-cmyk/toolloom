// No 0, O, 1, l or I, so a code is easy to read out or type.
export const ALPHABET = '23456789abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ';
export const CODE_LENGTH = 5;
// New codes have 5 characters. Links made before 22 Dec 2026 have 7 and must keep working.
export const CODE_PATTERN = /^[2-9a-km-np-zA-HJ-NP-Z]{5}(?:[2-9a-km-np-zA-HJ-NP-Z]{2})?$/;

/** A random code from a secure random source. Values are rejected, not folded, so every letter is equally likely. */
export function newCode(random: (n: number) => Uint8Array = (n) => crypto.getRandomValues(new Uint8Array(n))): string {
  const limit = 256 - (256 % ALPHABET.length);
  let out = '';
  while (out.length < CODE_LENGTH) {
    for (const b of random(16)) {
      if (b < limit && out.length < CODE_LENGTH) out += ALPHABET[b % ALPHABET.length];
    }
  }
  return out;
}

/** Takes a short link or a bare code and returns the code, or null. */
export function codeFromInput(input: string): string | null {
  const t = input.trim();
  const m = /\/s\/([A-Za-z0-9]+)\/?(?:[?#].*)?$/.exec(t);
  const code = m ? m[1] : t;
  return CODE_PATTERN.test(code) ? code : null;
}
