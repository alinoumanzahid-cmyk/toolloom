'use client';

import { useState } from 'react';
import { colorFormats, parseColor } from '@/lib/dev/colorconv';
import { CopyButton } from './Copy';

export function ColorConverter() {
  const [text, setText] = useState('#1E90FF');
  const c = parseColor(text);
  const f = c ? colorFormats(c) : null;

  return (
    <section className="tool-box" aria-label="Colour converter">
      <div className="controls">
        <label className="field"><span>Type a colour in any format</span>
          <input type="text" value={text} onChange={(e) => setText(e.target.value)} placeholder="#1E90FF, rgb(30, 144, 255) or hsl(210, 100%, 56%)" spellCheck={false} data-testid="color-input" />
        </label>
        <label className="field"><span>Or pick one</span>
          <input type="color" value={f ? f.hex.toLowerCase() : '#000000'} onChange={(e) => setText(e.target.value.toUpperCase())} aria-label="Colour picker" />
        </label>
      </div>
      {!text.trim() ? <p className="muted">Type a colour to convert it.</p> : !f ? (
        <p className="error" role="status">That colour was not understood. Try a hex code such as #1E90FF, rgb(30, 144, 255) or hsl(210, 100%, 56%).</p>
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
      <p className="muted"><small>CMYK here is a simple screen-based estimate. Printers use colour profiles, so printed colours can differ.</small></p>
    </section>
  );
}
