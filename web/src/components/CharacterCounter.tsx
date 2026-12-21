'use client';

import { useMemo, useState } from 'react';
import { useScreen } from '@/i18n/Screen';
import { LIMIT_PRESETS, charStats, limitStatus } from '@/lib/text/chars';

export function CharacterCounter() {
  const { s } = useScreen();
  const [text, setText] = useState('');
  const [preset, setPreset] = useState('post');
  const [custom, setCustom] = useState('500');
  const cs = useMemo(() => charStats(text), [text]);

  const customLimit = Number(custom);
  const limit = preset === 'custom' ? (Number.isInteger(customLimit) && customLimit > 0 ? customLimit : null) : LIMIT_PRESETS.find((p) => p.id === preset)!.limit;
  const st = limit === null ? null : limitStatus(cs.characters, limit);

  // s('stat.characters') s('stat.charactersNoSpaces') s('stat.letters') s('stat.digits') s('stat.spaces') s('stat.punctuation') s('stat.lines')
  // s('preset.post') s('preset.sms') s('preset.title') s('preset.description') s('preset.caption')
  const stats: [string, string, number][] = [
    ['Characters', s('stat.characters'), cs.characters],
    ['Characters (no spaces)', s('stat.charactersNoSpaces'), cs.charactersNoSpaces],
    ['Letters', s('stat.letters'), cs.letters],
    ['Digits', s('stat.digits'), cs.digits],
    ['Spaces', s('stat.spaces'), cs.spaces],
    ['Punctuation', s('stat.punctuation'), cs.punctuation],
    ['Lines', s('stat.lines'), cs.lines],
  ];

  return (
    <section className="tool-box" aria-label={s('ariaLabel')}>
      <label htmlFor="chc-text" className="visually-hidden">{s('yourText')}</label>
      <textarea id="chc-text" className="wc-text" rows={9} placeholder={s('placeholder')} value={text} onChange={(e) => setText(e.target.value)} />
      <div className="controls">
        <label className="field">
          <span>{s('limit')}</span>
          <select value={preset} onChange={(e) => setPreset(e.target.value)}>
            {LIMIT_PRESETS.map((p) => <option key={p.id} value={p.id}>{s(`preset.${p.id}`)}</option>)}
            <option value="custom">{s('customLimit')}</option>
          </select>
        </label>
        {preset === 'custom' && (
          <label className="field">
            <span>{s('customLimitChars')}</span>
            <input type="number" min={1} step={1} inputMode="numeric" value={custom} onChange={(e) => setCustom(e.target.value)} />
          </label>
        )}
      </div>
      <p className={`limit-line${st?.over ? ' over' : ''}`} role="status" aria-live="polite" data-testid="limit-line">
        {st === null ? s('limitInvalid') : st.over ? s('overLimit', { n: (-st.remaining).toLocaleString('en-US') }) : s('charsLeft', { n: st.remaining.toLocaleString('en-US') })}
      </p>
      <dl className="wc-stats" aria-live="polite">
        {stats.map(([k, label, v]) => (
          <div key={k} className="wc-stat">
            <dt>{label}</dt>
            <dd data-testid={`stat-${k.toLowerCase().replace(/[^a-z]+/g, '-')}`}>{v.toLocaleString('en-US')}</dd>
          </div>
        ))}
      </dl>
      <div className="actions">
        <button type="button" className="btn" onClick={() => setText('')} disabled={!text}>{s('common.clear')}</button>
      </div>
    </section>
  );
}
