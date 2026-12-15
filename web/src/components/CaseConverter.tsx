'use client';

import { useState } from 'react';
import { CASE_MODES, convertCase, type CaseMode } from '@/lib/text/case';

export function CaseConverter() {
  const [text, setText] = useState('');
  const [mode, setMode] = useState<CaseMode>('title');
  const [copied, setCopied] = useState(false);
  const out = convertCase(mode, text);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(out);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="tool-box" aria-label="Case converter">
      <label htmlFor="cc-in" className="visually-hidden">Your text</label>
      <textarea id="cc-in" className="wc-text" rows={7} placeholder="Type or paste your text here…" value={text} onChange={(e) => setText(e.target.value)} />
      <div className="mode-row" role="group" aria-label="Case style">
        {CASE_MODES.map((m) => (
          <button key={m.id} type="button" className={`btn${mode === m.id ? ' btn-primary' : ''}`} aria-pressed={mode === m.id} onClick={() => setMode(m.id)}>{m.label}</button>
        ))}
      </div>
      <label htmlFor="cc-out" className="visually-hidden">Result</label>
      <textarea id="cc-out" className="wc-text" rows={7} readOnly placeholder="The converted text appears here." value={out} data-testid="case-out" />
      <div className="actions">
        <button type="button" className="btn btn-primary" onClick={copy} disabled={!out}>{copied ? 'Copied' : 'Copy'}</button>
        <button type="button" className="btn" onClick={() => setText('')} disabled={!text}>Clear</button>
      </div>
    </section>
  );
}
