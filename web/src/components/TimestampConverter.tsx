'use client';

import { useEffect, useState } from 'react';
import { fromParts, isoUtc, parseTimestamp, relativeTime, utcString } from '@/lib/dev/timestamp';
import { Card } from './CalcParts';

const pad = (n: number) => String(n).padStart(2, '0');
const toLocalInput = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;

export function TimestampConverter() {
  const [now, setNow] = useState<Date | null>(null);
  const [input, setInput] = useState('1700000000');
  const [when, setWhen] = useState('2023-11-14T22:13:20');
  const [utc, setUtc] = useState(true);

  useEffect(() => {
    const tick = () => setNow(new Date());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 1000);
    return () => { clearTimeout(first); clearInterval(id); };
  }, []);

  const parsed = parseTimestamp(input);
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(when);
  const back = m ? fromParts({ y: +m[1], mo: +m[2], d: +m[3], h: +m[4], mi: +m[5], s: +(m[6] ?? 0) }, utc) : null;

  return (
    <div className="calc-grid">
      <Card title="Current Unix time">
        <dl className="result-list">
          <div><dt>Seconds</dt><dd data-testid="ts-now-s">{now ? Math.floor(now.getTime() / 1000) : '…'}</dd></div>
          <div><dt>Milliseconds</dt><dd>{now ? now.getTime() : '…'}</dd></div>
        </dl>
        <div className="actions"><button type="button" className="btn" onClick={() => now && setInput(String(Math.floor(now.getTime() / 1000)))}>Use the current time</button></div>
      </Card>
      <Card title="Timestamp to date">
        <label className="field"><span>Unix timestamp <small className="muted">seconds or milliseconds</small></span>
          <input type="text" inputMode="numeric" value={input} onChange={(e) => setInput(e.target.value)} spellCheck={false} />
        </label>
        {input.trim() === '' ? <p className="muted">Enter a timestamp.</p> : !parsed ? <p className="error" role="status">That is not a valid timestamp. Use digits only, for example 1700000000.</p> : (
          <dl className="result-list" role="status" aria-live="polite">
            <div><dt>Read as</dt><dd data-testid="ts-unit">{parsed.unit}</dd></div>
            <div><dt>UTC (ISO 8601)</dt><dd data-testid="ts-iso">{isoUtc(parsed.date)}</dd></div>
            <div><dt>UTC</dt><dd>{utcString(parsed.date)}</dd></div>
            <div><dt>Your time zone</dt><dd data-testid="ts-local">{parsed.date.toLocaleString('en-GB', { dateStyle: 'full', timeStyle: 'long' })}</dd></div>
            {now && <div><dt>Relative</dt><dd>{relativeTime(parsed.date, now)}</dd></div>}
          </dl>
        )}
      </Card>
      <Card title="Date to timestamp">
        <label className="field"><span>Date and time</span>
          <input type="datetime-local" step="1" value={when} onChange={(e) => setWhen(e.target.value)} />
        </label>
        <fieldset className="checks">
          <legend>Read this time as</legend>
          <label className="check"><input type="radio" name="ts-zone" checked={utc} onChange={() => setUtc(true)} /> UTC</label>
          <label className="check"><input type="radio" name="ts-zone" checked={!utc} onChange={() => setUtc(false)} /> My time zone</label>
        </fieldset>
        <div className="actions"><button type="button" className="btn" onClick={() => setWhen(toLocalInput(new Date()))}>Now</button></div>
        {back ? (
          <dl className="result-list" role="status" aria-live="polite">
            <div><dt>Seconds</dt><dd data-testid="ts-back-s"><strong>{Math.floor(back.getTime() / 1000)}</strong></dd></div>
            <div><dt>Milliseconds</dt><dd data-testid="ts-back-ms">{back.getTime()}</dd></div>
          </dl>
        ) : <p className="muted">Choose a valid date and time.</p>}
      </Card>
    </div>
  );
}
