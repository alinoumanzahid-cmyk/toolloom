'use client';

import { useState } from 'react';
import { useScreen } from '@/i18n/Screen';
import { CASE_MODES, convertCase, type CaseMode } from '@/lib/text/case';

export function CaseConverter() {
  const { s } = useScreen();
  const [text, setText] = useState('');
  const [mode, setMode] = useState<CaseMode>('title');
  const [copied, setCopied] = useState(false);
  const out = convertCase(mode, text);
  const labels: Partial<Record<CaseMode, string>> = {
    upper: s('mode.upper'),
    lower: s('mode.lower'),
    title: s('mode.title'),
    capitalize: s('mode.capitalize'),
    sentence: s('mode.sentence'),
  };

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
    <section className="tool-box" aria-label={s('ariaLabel')}>
      <label htmlFor="cc-in" className="visually-hidden">{s('yourText')}</label>
      <textarea id="cc-in" className="wc-text" rows={7} placeholder={s('placeholder.input')} value={text} onChange={(e) => setText(e.target.value)} />
      <div className="mode-row" role="group" aria-label={s('caseStyle')}>
        {CASE_MODES.map((m) => (
          <button key={m.id} type="button" className={`btn${mode === m.id ? ' btn-primary' : ''}`} aria-pressed={mode === m.id} onClick={() => setMode(m.id)}>{labels[m.id] ?? m.label}</button>
        ))}
      </div>
      <label htmlFor="cc-out" className="visually-hidden">{s('result')}</label>
      <textarea id="cc-out" className="wc-text" rows={7} readOnly placeholder={s('placeholder.output')} value={out} data-testid="case-out" />
      <div className="actions">
        <button type="button" className="btn btn-primary" onClick={copy} disabled={!out}>{copied ? s('common.copied') : s('common.copy')}</button>
        <button type="button" className="btn" onClick={() => setText('')} disabled={!text}>{s('common.clear')}</button>
      </div>
    </section>
  );
}
