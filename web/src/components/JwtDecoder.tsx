'use client';

import { useState } from 'react';
import { decodeJwt, expiryState } from '@/lib/dev/jwt';
import { useScreen } from '@/i18n/Screen';

const SAMPLE = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyLCJleHAiOjE1MTYyNDI2MjJ9.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c';

export function JwtDecoder() {
  const { s } = useScreen();
  const [token, setToken] = useState(SAMPLE);
  const r = decodeJwt(token);
  const state = r.ok ? expiryState(r.jwt, new Date()) : null;
  // s('state.no-expiry') s('state.valid') s('state.expired') s('state.not-yet')
  // s('time.iat') s('time.nbf') s('time.exp')
  // s('error.empty') s('error.parts') s('error.notObject.header') s('error.notObject.payload') s('error.decode.header') s('error.decode.payload')
  const errorKeys: Record<string, string> = {
    'Paste a token to decode it.': 'error.empty',
    'A JWT has three parts separated by dots. This text does not.': 'error.parts',
    'The header is not a JSON object.': 'error.notObject.header',
    'The payload is not a JSON object.': 'error.notObject.payload',
    'The header could not be decoded. Check that the token is complete.': 'error.decode.header',
    'The payload could not be decoded. Check that the token is complete.': 'error.decode.payload',
  };
  const timeKeys: Record<string, string> = { iat: 'time.iat', nbf: 'time.nbf', exp: 'time.exp' };

  return (
    <section className="tool-box" aria-label={s('ariaLabel')}>
      <label className="field"><span>{s('pasteLabel')}</span>
        <textarea className="wc-text code" rows={5} value={token} onChange={(e) => setToken(e.target.value)} spellCheck={false} placeholder={s('placeholder')} />
      </label>
      <div className="actions"><button type="button" className="btn" onClick={() => setToken('')}>{s('common.clear')}</button></div>
      {!r.ok ? <p className={token.trim() ? 'error' : 'muted'} role="status">{errorKeys[r.error] ? s(errorKeys[r.error]) : r.error}</p> : (
        <div role="status" aria-live="polite">
          <p data-testid="jwt-state"><strong>{s(`state.${state!}`)}</strong> {s('signature.pre')} <strong>{s('signature.bold')}</strong> {s('signature.post')}</p>
          <h2>{s('header')}</h2>
          <pre className="pre-line" data-testid="jwt-header">{JSON.stringify(r.jwt.header, null, 2)}</pre>
          <h2>{s('payload')}</h2>
          <pre className="pre-line" data-testid="jwt-payload">{JSON.stringify(r.jwt.payload, null, 2)}</pre>
          {r.jwt.times.length > 0 && (
            <dl className="result-list">
              {r.jwt.times.map((t) => <div key={t.claim}><dt>{timeKeys[t.claim] ? s(timeKeys[t.claim]) : t.label} ({t.claim})</dt><dd data-testid={`jwt-${t.claim}`}>{t.date.toISOString()}</dd></div>)}
            </dl>
          )}
          <h2>{s('signature')}</h2>
          <pre className="pre-line">{r.jwt.signature || s('empty')}</pre>
        </div>
      )}
      <p className="muted"><small>{s('privacy')}</small></p>
    </section>
  );
}
