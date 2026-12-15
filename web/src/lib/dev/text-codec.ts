// ---------- Base64 for text ----------
const STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

export function encodeBase64(text: string, o: { urlSafe: boolean; padding: boolean }): string {
  const b = new TextEncoder().encode(text);
  let out = '';
  for (let i = 0; i < b.length; i += 3) {
    const n = (b[i] << 16) | ((b[i + 1] ?? 0) << 8) | (b[i + 2] ?? 0);
    out += STD[(n >> 18) & 63] + STD[(n >> 12) & 63];
    out += i + 1 < b.length ? STD[(n >> 6) & 63] : '=';
    out += i + 2 < b.length ? STD[n & 63] : '=';
  }
  if (o.urlSafe) out = out.replace(/\+/g, '-').replace(/\//g, '_');
  return o.padding ? out : out.replace(/=+$/, '');
}

export type Decoded = { ok: true; text: string } | { ok: false; error: string };

/** Accepts standard or URL-safe letters, missing padding, and spaces or line breaks (as in e-mail style Base64). */
export function decodeBase64(input: string): Decoded {
  let s = input.replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
  if (s === '') return { ok: true, text: '' };
  const pad = /=+$/.exec(s)?.[0].length ?? 0;
  s = s.slice(0, s.length - pad);
  if (pad > 2) return { ok: false, error: 'Too many “=” at the end.' };
  const bad = /[^A-Za-z0-9+/]/.exec(s);
  if (bad) return { ok: false, error: `This is not valid Base64. Found “${bad[0]}”.` };
  if (s.length % 4 === 1) return { ok: false, error: 'This is not valid Base64. The length is wrong.' };
  if (pad && (s.length + pad) % 4 !== 0) return { ok: false, error: 'The “=” padding does not match the length.' };
  const bytes: number[] = [];
  for (let i = 0; i < s.length; i += 4) {
    const c = [0, 1, 2, 3].map((k) => (i + k < s.length ? STD.indexOf(s[i + k]) : 0));
    const n = (c[0] << 18) | (c[1] << 12) | (c[2] << 6) | c[3];
    const left = s.length - i;
    bytes.push((n >> 16) & 255);
    if (left > 2) bytes.push((n >> 8) & 255);
    if (left > 3) bytes.push(n & 255);
  }
  try {
    return { ok: true, text: new TextDecoder('utf-8', { fatal: true }).decode(new Uint8Array(bytes)) };
  } catch {
    return { ok: false, error: 'This decodes to data that is not text (it may be a file or image).' };
  }
}

// ---------- URL encoding ----------
export type UrlScope = 'component' | 'full';

/** "component" encodes everything except letters, digits and - _ . ! ~ * ' ( ). "full" also leaves ; / ? : @ & = + $ , # alone. */
export function encodeUrl(text: string, scope: UrlScope): Decoded {
  try {
    return { ok: true, text: scope === 'component' ? encodeURIComponent(text) : encodeURI(text) };
  } catch {
    return { ok: false, error: 'This text has a broken emoji or character pair that cannot be encoded.' };
  }
}

export function decodeUrl(text: string, plusAsSpace: boolean): Decoded {
  try {
    return { ok: true, text: decodeURIComponent(plusAsSpace ? text.replace(/\+/g, ' ') : text) };
  } catch {
    return { ok: false, error: 'This is not valid URL encoding. A “%” must be followed by two hex digits and form real characters.' };
  }
}
