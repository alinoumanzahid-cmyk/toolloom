'use client';

import { useState } from 'react';
import { useScreen } from '@/i18n/Screen';
import { FORMAT_STEPS, formatText, type FormatOptions } from '@/lib/text/format';

export function TextFormatter() {
  const { s } = useScreen();
  const [text, setText] = useState('');
  const [opts, setOpts] = useState<FormatOptions>({ trimLines: true, collapseSpaces: true, removeEmptyLines: false, removeDuplicates: false, sortLines: false, joinLines: false });
  const [copied, setCopied] = useState(false);
  const out = formatText(text, opts);

  const copy = async () => {
    try { await navigator.clipboard.writeText(out); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { setCopied(false); }
  };

  return (
    <section className="tool-box" aria-label={s('ariaLabel')}>
      <label htmlFor="tf-in" className="visually-hidden">{s('label.input')}</label>
      <textarea id="tf-in" className="wc-text" rows={8} placeholder={s('placeholder.input')} value={text} onChange={(e) => setText(e.target.value)} />
      <fieldset className="checks">
        <legend>{s('legend')}</legend>
        {/* s('step.trimLines') s('step.collapseSpaces') s('step.removeEmptyLines') s('step.removeDuplicates') s('step.sortLines') s('step.joinLines') */}
        {FORMAT_STEPS.map((step) => (
          <label key={step.key} className="check">
            <input type="checkbox" checked={opts[step.key]} onChange={() => setOpts({ ...opts, [step.key]: !opts[step.key] })} /> {s(`step.${step.key}`)}
          </label>
        ))}
      </fieldset>
      <label htmlFor="tf-out" className="visually-hidden">{s('label.result')}</label>
      <textarea id="tf-out" className="wc-text" rows={8} readOnly placeholder={s('placeholder.result')} value={out} data-testid="tf-out" />
      <div className="actions">
        <button type="button" className="btn btn-primary" onClick={copy} disabled={!out}>{copied ? s('common.copied') : s('common.copy')}</button>
        <button type="button" className="btn" onClick={() => setText('')} disabled={!text}>{s('common.clear')}</button>
      </div>
    </section>
  );
}
