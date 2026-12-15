'use client';

import { useState } from 'react';
import { MAX_LENGTH, MIN_LENGTH, buildCharset, entropyBits, generatePassword, strengthLabel, type PasswordOptions } from '@/lib/security/password';
import { Card } from './CalcParts';

const TYPES: { key: keyof PasswordOptions; label: string }[] = [
  { key: 'lowercase', label: 'Lowercase (a-z)' },
  { key: 'uppercase', label: 'Uppercase (A-Z)' },
  { key: 'numbers', label: 'Numbers (0-9)' },
  { key: 'symbols', label: 'Symbols (!@#$…)' },
  { key: 'excludeAmbiguous', label: 'Exclude look-alikes (l, 1, I, O, 0)' },
];

export function PasswordGenerator() {
  const [length, setLength] = useState(16);
  const [opts, setOpts] = useState<PasswordOptions>({ lowercase: true, uppercase: true, numbers: true, symbols: true, excludeAmbiguous: false });
  const [password, setPassword] = useState('');
  const [copied, setCopied] = useState(false);

  const pool = buildCharset(opts).length;
  const noType = !(opts.lowercase || opts.uppercase || opts.numbers || opts.symbols);
  const bits = entropyBits(password.length, pool);

  const regenerate = (len: number, o: PasswordOptions) => { setPassword(generatePassword(len, o)); setCopied(false); };
  const changeLength = (n: number) => { setLength(n); regenerate(n, opts); };
  const toggle = (k: keyof PasswordOptions) => {
    const next = { ...opts, [k]: !opts[k] };
    setOpts(next);
    regenerate(length, next);
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(password); setCopied(true); } catch { setCopied(false); }
  };

  return (
    <Card title="Generate a password">
      <label className="field">
        <span>Length: <strong data-testid="pw-length">{length}</strong></span>
        <input type="range" min={MIN_LENGTH} max={MAX_LENGTH} value={length} onChange={(e) => changeLength(Number(e.target.value))} aria-label="Password length" />
      </label>
      <fieldset className="checks">
        <legend>Characters to include</legend>
        {TYPES.map((t) => (
          <label key={t.key} className="check">
            <input type="checkbox" checked={opts[t.key]} onChange={() => toggle(t.key)} /> {t.label}
          </label>
        ))}
      </fieldset>
      {noType && <p className="error" role="status">Choose at least one type of character.</p>}
      <label htmlFor="pw-out" className="visually-hidden">Your password</label>
      <input id="pw-out" className="pw-out" type="text" readOnly value={password} placeholder="Press Generate" spellCheck={false} autoComplete="off" data-testid="pw-out" />
      {password && (
        <p role="status" aria-live="polite">Strength: <strong data-testid="pw-strength">{strengthLabel(bits)}</strong> <span className="muted">(about {bits} bits)</span></p>
      )}
      <div className="actions">
        <button type="button" className="btn btn-primary" onClick={() => regenerate(length, opts)} disabled={noType}>Generate</button>
        <button type="button" className="btn" onClick={copy} disabled={!password}>{copied ? 'Copied' : 'Copy'}</button>
      </div>
    </Card>
  );
}
