'use client';

import { useState } from 'react';
import { FORMAT_STEPS, formatText, type FormatOptions } from '@/lib/text/format';

export function TextFormatter() {
  const [text, setText] = useState('');
  const [opts, setOpts] = useState<FormatOptions>({ trimLines: true, collapseSpaces: true, removeEmptyLines: false, removeDuplicates: false, sortLines: false, joinLines: false });
  const [copied, setCopied] = useState(false);
  const out = formatText(text, opts);

  const copy = async () => {
    try { await navigator.clipboard.writeText(out); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { setCopied(false); }
  };

  return (
    <section className="tool-box" aria-label="Text formatter">
      <label htmlFor="tf-in" className="visually-hidden">Your text</label>
      <textarea id="tf-in" className="wc-text" rows={8} placeholder="Paste your text here…" value={text} onChange={(e) => setText(e.target.value)} />
      <fieldset className="checks">
        <legend>Clean-up steps</legend>
        {FORMAT_STEPS.map((s) => (
          <label key={s.key} className="check">
            <input type="checkbox" checked={opts[s.key]} onChange={() => setOpts({ ...opts, [s.key]: !opts[s.key] })} /> {s.label}
          </label>
        ))}
      </fieldset>
      <label htmlFor="tf-out" className="visually-hidden">Result</label>
      <textarea id="tf-out" className="wc-text" rows={8} readOnly placeholder="The cleaned text appears here." value={out} data-testid="tf-out" />
      <div className="actions">
        <button type="button" className="btn btn-primary" onClick={copy} disabled={!out}>{copied ? 'Copied' : 'Copy'}</button>
        <button type="button" className="btn" onClick={() => setText('')} disabled={!text}>Clear</button>
      </div>
    </section>
  );
}
