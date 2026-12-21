'use client';

import { useState } from 'react';
import { passwordStrength } from '@/lib/security/strength';

const COLORS = ['#e5484d', '#f0883e', '#d9a800', '#46a758', '#2da44e'];

export function PasswordStrength() {
  const [pw, setPw] = useState('');
  const [show, setShow] = useState(false);
  const r = passwordStrength(pw);

  return (
    <section className="tool-box" aria-label="Password strength checker">
      <label className="field"><span>Type a password to test</span>
        <input type={show ? 'text' : 'password'} value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="off" spellCheck={false} data-testid="pw-input" />
      </label>
      <label className="check"><input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} /> Show the password</label>
      <p className="muted"><small>Everything is checked on your device. The password is never sent or saved. Still, do not test a password you use for something important.</small></p>
      {r ? (
        <div role="status" aria-live="polite">
          <div className="strength-bar" aria-hidden="true"><span style={{ width: `${(r.score + 1) * 20}%`, background: COLORS[r.score] }} /></div>
          <p className="big-result" data-testid="pw-label" style={{ color: COLORS[r.score] }}>{r.label}</p>
          <dl className="result-list">
            <div><dt>Strength</dt><dd data-testid="pw-bits">about {r.bits} bits</dd></div>
            <div><dt>Time to crack by guessing</dt><dd data-testid="pw-time">{r.crackTime}</dd></div>
            <div><dt>Length</dt><dd>{pw.length} characters</dd></div>
          </dl>
          <ul className="check-list" aria-label="What it contains">
            {([['lower', 'Lower case letters'], ['upper', 'Upper case letters'], ['digit', 'Numbers'], ['symbol', 'Symbols'], ['length12', '12 or more characters']] as const).map(([k, label]) => (
              <li key={k}>{r.checks[k] ? '✓' : '✗'} {label}</li>
            ))}
          </ul>
          {r.tips.length > 0 && (<><h2>How to make it stronger</h2><ul data-testid="pw-tips">{r.tips.map((t) => <li key={t}>{t}</li>)}</ul></>)}
          <p className="muted"><small>The crack time assumes a fast offline attack of ten billion guesses a second. Real sites slow guessing down, but a leaked database does not.</small></p>
        </div>
      ) : <p className="muted">Type something above to see how strong it is.</p>}
    </section>
  );
}
