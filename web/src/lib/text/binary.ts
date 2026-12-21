export type Base = 2 | 8 | 10 | 16;
export const BASES: { base: Base; label: string; width: number }[] = [
  { base: 2, label: 'Binary', width: 8 },
  { base: 16, label: 'Hex', width: 2 },
  { base: 10, label: 'Decimal', width: 1 },
  { base: 8, label: 'Octal', width: 3 },
];

/** Text to the bytes (UTF-8) written in the chosen base, separated by spaces. */
export function encodeText(text: string, base: Base): string {
  const width = BASES.find((b) => b.base === base)!.width;
  return [...new TextEncoder().encode(text)].map((b) => b.toString(base).toUpperCase().padStart(width, '0')).join(' ');
}

export type DecodeResult = { ok: true; text: string } | { ok: false; error: string };

export function decodeText(input: string, base: Base): DecodeResult {
  let s = input.trim();
  if (!s) return { ok: true, text: '' };
  if (base === 16) s = s.replace(/0x/gi, ' ').replace(/[,;]/g, ' ');
  else s = s.replace(/[,;]/g, ' ');
  let tokens = s.split(/\s+/).filter(Boolean);
  // Binary or hex with no spaces: cut into whole bytes.
  const size = base === 2 ? 8 : base === 16 ? 2 : 0;
  if (size && tokens.length === 1 && tokens[0].length > size) {
    if (tokens[0].length % size) return { ok: false, error: `Without spaces, the length must be a multiple of ${size} digits.` };
    tokens = tokens[0].match(new RegExp(`.{${size}}`, 'g'))!;
  }
  const valid = { 2: /^[01]+$/, 8: /^[0-7]+$/, 10: /^\d+$/, 16: /^[0-9a-f]+$/i }[base];
  const bytes: number[] = [];
  for (const t of tokens) {
    if (!valid.test(t)) return { ok: false, error: `"${t}" is not valid ${BASES.find((b) => b.base === base)!.label.toLowerCase()}.` };
    const v = parseInt(t, base);
    if (v > 255) return { ok: false, error: `"${t}" is larger than one byte (255).` };
    bytes.push(v);
  }
  try {
    return { ok: true, text: new TextDecoder('utf-8', { fatal: true }).decode(new Uint8Array(bytes)) };
  } catch {
    return { ok: false, error: 'Those bytes are not valid UTF-8 text.' };
  }
}
