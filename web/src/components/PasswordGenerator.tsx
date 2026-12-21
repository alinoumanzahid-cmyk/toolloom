'use client';

import { useState } from 'react';
import { MAX_LENGTH, MIN_LENGTH, buildCharset, entropyBits, generatePassword, strengthLabel, type PasswordOptions } from '@/lib/security/password';
import { Card } from './CalcParts';
import { useScreen } from '@/i18n/Screen';

const TYPE_KEYS: (keyof PasswordOptions)[] = ['lowercase', 'uppercase', 'numbers', 'symbols', 'excludeAmbiguous'];

export function PasswordGenerator() {
  const { s } = useScreen();
  const typeLabels: Record<keyof PasswordOptions, string> = {
    lowercase: s('type.lowercase'),
    uppercase: s('type.uppercase'),
    numbers: s('type.numbers'),
    symbols: s('type.symbols'),
    excludeAmbiguous: s('type.excludeAmbiguous'),
  };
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
    <Card title={s('title')}>
      <label className="field">
        <span>{s('length')} <strong data-testid="pw-length">{length}</strong></span>
        <input type="range" min={MIN_LENGTH} max={MAX_LENGTH} value={length} onChange={(e) => changeLength(Number(e.target.value))} aria-label={s('lengthAria')} />
      </label>
      <fieldset className="checks">
        <legend>{s('charactersLegend')}</legend>
        {TYPE_KEYS.map((k) => (
          <label key={k} className="check">
            <input type="checkbox" checked={opts[k]} onChange={() => toggle(k)} /> {typeLabels[k]}
          </label>
        ))}
      </fieldset>
      {noType && <p className="error" role="status">{s('error.noType')}</p>}
      <label htmlFor="pw-out" className="visually-hidden">{s('yourPassword')}</label>
      <input id="pw-out" className="pw-out" type="text" readOnly value={password} placeholder={s('placeholder')} spellCheck={false} autoComplete="off" data-testid="pw-out" />
      {password && (
        <p role="status" aria-live="polite">{s('strength')} <strong data-testid="pw-strength">{strengthLabel(bits)}</strong> <span className="muted">{s('aboutBits', { bits })}</span></p>
      )}
      <div className="actions">
        <button type="button" className="btn btn-primary" onClick={() => regenerate(length, opts)} disabled={noType}>{s('generate')}</button>
        <button type="button" className="btn" onClick={copy} disabled={!password}>{copied ? s('common.copied') : s('common.copy')}</button>
      </div>
    </Card>
  );
}
