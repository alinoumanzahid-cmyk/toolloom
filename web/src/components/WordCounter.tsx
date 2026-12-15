'use client';

import { useMemo, useState } from 'react';
import { countText, formatMinutes } from '@/lib/text/count';

export function WordCounter() {
  const [text, setText] = useState('');
  const s = useMemo(() => countText(text), [text]);
  const stats: [string, string][] = [
    ['Words', String(s.words)],
    ['Characters', String(s.characters)],
    ['Characters (no spaces)', String(s.charactersNoSpaces)],
    ['Sentences', String(s.sentences)],
    ['Paragraphs', String(s.paragraphs)],
    ['Reading time', formatMinutes(s.readingMinutes)],
    ['Speaking time', formatMinutes(s.speakingMinutes)],
  ];
  return (
    <section className="tool-box" aria-label="Word counter">
      <label htmlFor="wc-text" className="visually-hidden">Your text</label>
      <textarea id="wc-text" className="wc-text" rows={10} placeholder="Type or paste your text here…" value={text} onChange={(e) => setText(e.target.value)} />
      <dl className="wc-stats" aria-live="polite">
        {stats.map(([k, v]) => (
          <div key={k} className="wc-stat">
            <dt>{k}</dt>
            <dd data-testid={`stat-${k.toLowerCase().replace(/[^a-z]+/g, '-')}`}>{v}</dd>
          </div>
        ))}
      </dl>
      <div className="actions">
        <button type="button" className="btn" onClick={() => setText('')} disabled={!text}>Clear</button>
      </div>
    </section>
  );
}
