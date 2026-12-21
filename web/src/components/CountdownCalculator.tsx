'use client';

import { useEffect, useState } from 'react';
import { countdown, parseLocalDateTime } from '@/lib/dates/countdown';
import { Card, Field } from './CalcParts';
import { useScreen } from '@/i18n/Screen';

export function CountdownCalculator() {
  const { s } = useScreen();
  const [name, setName] = useState('');
  const [target, setTarget] = useState('');
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 1000);
    return () => { clearTimeout(first); clearInterval(id); };
  }, []);

  const t = parseLocalDateTime(target);
  const r = t !== null && now !== null ? countdown(now, t) : null;
  // s('unit.days') s('unit.hours') s('unit.minutes') s('unit.seconds')
  const boxes: [string, string, number | undefined][] = [['days', s('unit.days'), r?.days], ['hours', s('unit.hours'), r?.hours], ['minutes', s('unit.minutes'), r?.minutes], ['seconds', s('unit.seconds'), r?.seconds]];
  const who = name.trim();

  return (
    <div className="calc-grid">
      <Card title={s('eventTitle')}>
        <div className="controls">
          <Field label={s('eventName')} hint={s('optional')} type="text" value={name} onChange={setName} />
          <Field label={s('dateTime')} type="datetime-local" value={target} onChange={setTarget} />
        </div>
        {target !== '' && t === null && <p className="error" role="status">{s('error.invalid')}</p>}
      </Card>
      <Card title={s('timeLeft')}>
        {r ? (
          <div>
            <p className="calc-result" data-testid="cd-heading">{r.past ? (who ? s('heading.sinceNamed', { name: who }) : s('heading.sinceDefault')) : (who ? s('heading.untilNamed', { name: who }) : s('heading.untilDefault'))}</p>
            <div className="cd-boxes">
              {boxes.map(([id, label, v]) => (
                <div key={id} className="cd-box"><strong data-testid={`cd-${id}`}>{v}</strong><span>{label}</span></div>
              ))}
            </div>
            <p className="muted note">{s('note.timeZone')}</p>
          </div>
        ) : (
          <p className="muted">{s('empty')}</p>
        )}
      </Card>
    </div>
  );
}
