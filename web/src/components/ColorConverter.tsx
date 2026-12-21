'use client';

import { useState } from 'react';
import { colorFormats, parseColor } from '@/lib/dev/colorconv';
import { CopyButton } from './Copy';
import { useScreen } from '@/i18n/Screen';

export function ColorConverter() {
  const { s } = useScreen();
  const [text, setText] = useState('#1E90FF');
  const c = parseColor(text);
  const f = c ? colorFormats(c) : null;

  return (
    <section className="tool-box" aria-label={s('aria')}>
      <div className="controls">
        <label className="field"><span>{s('typeLabel')}</span>
          <input type="text" value={text} onChange={(e) => setText(e.target.value)} placeholder={s('placeholder')} spellCheck={false} data-testid="color-input" />
        </label>
        <label className="field"><span>{s('pickLabel')}</span>
          <input type="color" value={f ? f.hex.toLowerCase() : '#000000'} onChange={(e) => setText(e.target.value.toUpperCase())} aria-label={s('pickerAria')} />
        </label>
      </div>
      {!text.trim() ? <p className="muted">{s('empty')}</p> : !f ? (
        <p className="error" role="status">{s('error')}</p>
      ) : (
        <div role="status" aria-live="polite" className="color-out">
          <span className="swatch" style={{ background: f.hex }} aria-hidden="true" />
          <dl className="result-list">
            {(['hex', 'rgb', 'hsl', 'cmyk'] as const).map((k) => (
              <div key={k}><dt>{k.toUpperCase()}</dt><dd><code data-testid={`color-${k}`}>{f[k]}</code> <CopyButton value={f[k]} /></dd></div>
            ))}
          </dl>
        </div>
      )}
      <p className="muted"><small>{s('cmykNote')}</small></p>
    </section>
  );
}
