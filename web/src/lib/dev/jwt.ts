export type Jwt = {
  header: Record<string, unknown>;
  payload: Record<string, unknown>;
  signature: string;
  times: { claim: string; label: string; date: Date }[];
};

function b64urlToText(part: string): string {
  const b64 = part.replace(/-/g, '+').replace(/_/g, '/');
  const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
  const bin = atob(padded);
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

const TIME_CLAIMS: [string, string][] = [['iat', 'Issued at'], ['nbf', 'Not valid before'], ['exp', 'Expires']];

/** Reads a JSON Web Token. It does NOT check the signature: anyone can read a token's contents. */
export function decodeJwt(token: string): { ok: true; jwt: Jwt } | { ok: false; error: string } {
  const t = token.trim().replace(/^Bearer\s+/i, '');
  if (!t) return { ok: false, error: 'Paste a token to decode it.' };
  const parts = t.split('.');
  if (parts.length !== 3) return { ok: false, error: 'A JWT has three parts separated by dots. This text does not.' };
  const read = (name: string, p: string): Record<string, unknown> | string => {
    try {
      const v = JSON.parse(b64urlToText(p));
      if (v === null || typeof v !== 'object' || Array.isArray(v)) return `The ${name} is not a JSON object.`;
      return v as Record<string, unknown>;
    } catch {
      return `The ${name} could not be decoded. Check that the token is complete.`;
    }
  };
  const header = read('header', parts[0]);
  if (typeof header === 'string') return { ok: false, error: header };
  const payload = read('payload', parts[1]);
  if (typeof payload === 'string') return { ok: false, error: payload };
  const times: Jwt['times'] = [];
  for (const [claim, label] of TIME_CLAIMS) {
    const v = payload[claim];
    if (typeof v === 'number' && Number.isFinite(v)) {
      const d = new Date(v * 1000);
      if (!Number.isNaN(d.getTime())) times.push({ claim, label, date: d });
    }
  }
  return { ok: true, jwt: { header, payload, signature: parts[2], times } };
}

export type ExpiryState = 'no-expiry' | 'valid' | 'expired' | 'not-yet';

export function expiryState(jwt: Jwt, now: Date): ExpiryState {
  const nbf = jwt.times.find((t) => t.claim === 'nbf');
  const exp = jwt.times.find((t) => t.claim === 'exp');
  if (nbf && now < nbf.date) return 'not-yet';
  if (exp) return now >= exp.date ? 'expired' : 'valid';
  return 'no-expiry';
}
