'use client';

import { useEffect, useState } from 'react';
import { countdown, parseLocalDateTime } from '@/lib/dates/countdown';
import { Card, Field } from './CalcParts';

export function CountdownCalculator() {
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
  const boxes: [string, number | undefined][] = [['Days', r?.days], ['Hours', r?.hours], ['Minutes', r?.minutes], ['Seconds', r?.seconds]];

  return (
    <div className="calc-grid">
      <Card title="Your event">
        <div className="controls">
          <Field label="Event name" hint="optional" type="text" value={name} onChange={setName} />
          <Field label="Date and time" type="datetime-local" value={target} onChange={setTarget} />
        </div>
        {target !== '' && t === null && <p className="error" role="status">Please enter a valid date and time.</p>}
      </Card>
      <Card title="Time left">
        {r ? (
          <div>
            <p className="calc-result" data-testid="cd-heading">{r.past ? 'Time since' : 'Time until'}{name.trim() ? ` ${name.trim()}` : ' your event'}</p>
            <div className="cd-boxes">
              {boxes.map(([label, v]) => (
                <div key={label} className="cd-box"><strong data-testid={`cd-${label.toLowerCase()}`}>{v}</strong><span>{label}</span></div>
              ))}
            </div>
            <p className="muted note">In your device&apos;s local time zone.</p>
          </div>
        ) : (
          <p className="muted">Choose a date and time to start the countdown.</p>
        )}
      </Card>
    </div>
  );
}
