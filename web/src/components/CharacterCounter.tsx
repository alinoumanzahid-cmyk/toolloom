'use client';

import { useMemo, useState } from 'react';
import { LIMIT_PRESETS, charStats, limitStatus } from '@/lib/text/chars';

export function CharacterCounter() {
  const [text, setText] = useState('');
  const [preset, setPreset] = useState('post');
  const [custom, setCustom] = useState('500');
  const s = useMemo(() => charStats(text), [text]);

  const customLimit = Number(custom);
  const limit = preset === 'custom' ? (Number.isInteger(customLimit) && customLimit > 0 ? customLimit : null) : LIMIT_PRESETS.find((p) => p.id === preset)!.limit;
  const st = limit === null ? null : limitStatus(s.characters, limit);

  const stats: [string, number][] = [
    ['Characters', s.characters],
    ['Characters (no spaces)', s.charactersNoSpaces],
    ['Letters', s.letters],
    ['Digits', s.digits],
    ['Spaces', s.spaces],
    ['Punctuation', s.punctuation],
    ['Lines', s.lines],
  ];

  return (
    <section className="tool-box" aria-label="Character counter">
      <label htmlFor="chc-text" className="visually-hidden">Your text</label>
      <textarea id="chc-text" className="wc-text" rows={9} placeholder="Type or paste your text here…" value={text} onChange={(e) => setText(e.target.value)} />
      <div className="controls">
        <label className="field">
          <span>Limit</span>
          <select value={preset} onChange={(e) => setPreset(e.target.value)}>
            {LIMIT_PRESETS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
            <option value="custom">Custom limit</option>
          </select>
        </label>
        {preset === 'custom' && (
          <label className="field">
            <span>Custom limit (characters)</span>
            <input type="number" min={1} step={1} inputMode="numeric" value={custom} onChange={(e) => setCustom(e.target.value)} />
          </label>
        )}
      </div>
      <p className={`limit-line${st?.over ? ' over' : ''}`} role="status" aria-live="polite" data-testid="limit-line">
        {st === null ? 'Enter a whole number above zero for the limit.' : st.over ? `${(-st.remaining).toLocaleString('en-US')} over the limit` : `${st.remaining.toLocaleString('en-US')} characters left`}
      </p>
      <dl className="wc-stats" aria-live="polite">
        {stats.map(([k, v]) => (
          <div key={k} className="wc-stat">
            <dt>{k}</dt>
            <dd data-testid={`stat-${k.toLowerCase().replace(/[^a-z]+/g, '-')}`}>{v.toLocaleString('en-US')}</dd>
          </div>
        ))}
      </dl>
      <div className="actions">
        <button type="button" className="btn" onClick={() => setText('')} disabled={!text}>Clear</button>
      </div>
    </section>
  );
}
