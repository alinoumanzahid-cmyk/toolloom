'use client';

import { useState } from 'react';
import { decodeJwt, expiryState } from '@/lib/dev/jwt';

const SAMPLE = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyLCJleHAiOjE1MTYyNDI2MjJ9.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c';
const STATE_TEXT = { 'no-expiry': 'This token has no expiry time.', valid: 'This token has not expired.', expired: 'This token has expired.', 'not-yet': 'This token is not valid yet.' };

export function JwtDecoder() {
  const [token, setToken] = useState(SAMPLE);
  const r = decodeJwt(token);
  const state = r.ok ? expiryState(r.jwt, new Date()) : null;

  return (
    <section className="tool-box" aria-label="JWT decoder">
      <label className="field"><span>Paste a JWT</span>
        <textarea className="wc-text code" rows={5} value={token} onChange={(e) => setToken(e.target.value)} spellCheck={false} placeholder="eyJhbGciOi…" />
      </label>
      <div className="actions"><button type="button" className="btn" onClick={() => setToken('')}>Clear</button></div>
      {!r.ok ? <p className={token.trim() ? 'error' : 'muted'} role="status">{r.error}</p> : (
        <div role="status" aria-live="polite">
          <p data-testid="jwt-state"><strong>{STATE_TEXT[state!]}</strong> The signature is <strong>not checked</strong> here, so do not treat a decoded token as proof of who sent it.</p>
          <h2>Header</h2>
          <pre className="pre-line" data-testid="jwt-header">{JSON.stringify(r.jwt.header, null, 2)}</pre>
          <h2>Payload</h2>
          <pre className="pre-line" data-testid="jwt-payload">{JSON.stringify(r.jwt.payload, null, 2)}</pre>
          {r.jwt.times.length > 0 && (
            <dl className="result-list">
              {r.jwt.times.map((t) => <div key={t.claim}><dt>{t.label} ({t.claim})</dt><dd data-testid={`jwt-${t.claim}`}>{t.date.toISOString()}</dd></div>)}
            </dl>
          )}
          <h2>Signature</h2>
          <pre className="pre-line">{r.jwt.signature || '(empty)'}</pre>
        </div>
      )}
      <p className="muted"><small>Decoding happens in your browser. The token is never sent anywhere.</small></p>
    </section>
  );
}
