'use client';

import { useMemo, useState } from 'react';
import { countText, formatMinutes } from '@/lib/text/count';
import { useScreen } from '@/i18n/Screen';

export function WordCounter() {
  const [text, setText] = useState('');
  const { s } = useScreen();
  const c = useMemo(() => countText(text), [text]);
  const stats: [string, string, string][] = [
    ['words', s('stat.words'), String(c.words)],
    ['characters', s('stat.characters'), String(c.characters)],
    ['characters-no-spaces-', s('stat.charactersNoSpaces'), String(c.charactersNoSpaces)],
    ['sentences', s('stat.sentences'), String(c.sentences)],
    ['paragraphs', s('stat.paragraphs'), String(c.paragraphs)],
    ['reading-time', s('stat.readingTime'), formatMinutes(c.readingMinutes)],
    ['speaking-time', s('stat.speakingTime'), formatMinutes(c.speakingMinutes)],
  ];
  return (
    <section className="tool-box" aria-label={s('label')}>
      <label htmlFor="wc-text" className="visually-hidden">{s('textLabel')}</label>
      <textarea id="wc-text" className="wc-text" rows={10} placeholder={s('placeholder')} value={text} onChange={(e) => setText(e.target.value)} />
      <dl className="wc-stats" aria-live="polite">
        {stats.map(([id, k, v]) => (
          <div key={id} className="wc-stat">
            <dt>{k}</dt>
            <dd data-testid={`stat-${id}`}>{v}</dd>
          </div>
        ))}
      </dl>
      <div className="actions">
        <button type="button" className="btn" onClick={() => setText('')} disabled={!text}>{s('common.clear')}</button>
      </div>
    </section>
  );
}
