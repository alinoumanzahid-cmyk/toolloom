'use client';

import { useEffect, useState } from 'react';
import { fromParts, isoUtc, parseTimestamp, relativeTime, utcString } from '@/lib/dev/timestamp';
import { Card } from './CalcParts';
import { useScreen } from '@/i18n/Screen';

const pad = (n: number) => String(n).padStart(2, '0');
const toLocalInput = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;

export function TimestampConverter() {
  const { s, p } = useScreen();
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

  // s('unit.seconds') s('unit.milliseconds')
  // Map the English text from lib relativeTime() to translated plural strings.
  // p('relative.ago.year') p('relative.ago.month') p('relative.ago.day') p('relative.ago.hour') p('relative.ago.minute') p('relative.ago.second')
  // p('relative.in.year') p('relative.in.month') p('relative.in.day') p('relative.in.hour') p('relative.in.minute') p('relative.in.second')
  const relText = (raw: string) => {
    if (raw === 'now') return s('relative.now');
    const mm = /^(?:in (\d+) (\w+?)s?|(\d+) (\w+?)s? ago)$/.exec(raw);
    if (!mm) return raw;
    const ago = mm[3] !== undefined;
    const n = Number(ago ? mm[3] : mm[1]);
    const unit = ago ? mm[4] : mm[2];
    if (!['year', 'month', 'day', 'hour', 'minute', 'second'].includes(unit)) return raw;
    return p(`relative.${ago ? 'ago' : 'in'}.${unit}`, n);
  };

  return (
    <div className="calc-grid">
      <Card title={s('currentTime')}>
        <dl className="result-list">
          <div><dt>{s('seconds')}</dt><dd data-testid="ts-now-s">{now ? Math.floor(now.getTime() / 1000) : '…'}</dd></div>
          <div><dt>{s('milliseconds')}</dt><dd>{now ? now.getTime() : '…'}</dd></div>
        </dl>
        <div className="actions"><button type="button" className="btn" onClick={() => now && setInput(String(Math.floor(now.getTime() / 1000)))}>{s('useCurrent')}</button></div>
      </Card>
      <Card title={s('toDate.title')}>
        <label className="field"><span>{s('toDate.label')} <small className="muted">{s('toDate.hint')}</small></span>
          <input type="text" inputMode="numeric" value={input} onChange={(e) => setInput(e.target.value)} spellCheck={false} />
        </label>
        {input.trim() === '' ? <p className="muted">{s('toDate.empty')}</p> : !parsed ? <p className="error" role="status">{s('toDate.invalid')}</p> : (
          <dl className="result-list" aria-live="polite" aria-atomic="true">
            <div><dt>{s('readAs')}</dt><dd data-testid="ts-unit">{s(parsed.unit === 'seconds' ? 'unit.seconds' : 'unit.milliseconds')}</dd></div>
            <div><dt>{s('utcIso')}</dt><dd data-testid="ts-iso">{isoUtc(parsed.date)}</dd></div>
            <div><dt>{s('utc')}</dt><dd>{utcString(parsed.date)}</dd></div>
            <div><dt>{s('yourZone')}</dt><dd data-testid="ts-local">{parsed.date.toLocaleString('en-GB', { dateStyle: 'full', timeStyle: 'long' })}</dd></div>
            {now && <div><dt>{s('relative')}</dt><dd>{relText(relativeTime(parsed.date, now))}</dd></div>}
          </dl>
        )}
      </Card>
      <Card title={s('toTs.title')}>
        <label className="field"><span>{s('toTs.label')}</span>
          <input type="datetime-local" step="1" value={when} onChange={(e) => setWhen(e.target.value)} />
        </label>
        <fieldset className="checks">
          <legend>{s('toTs.readThisAs')}</legend>
          <label className="check"><input type="radio" name="ts-zone" checked={utc} onChange={() => setUtc(true)} /> {s('utc')}</label>
          <label className="check"><input type="radio" name="ts-zone" checked={!utc} onChange={() => setUtc(false)} /> {s('toTs.myZone')}</label>
        </fieldset>
        <div className="actions"><button type="button" className="btn" onClick={() => setWhen(toLocalInput(new Date()))}>{s('toTs.now')}</button></div>
        {back ? (
          <dl className="result-list" aria-live="polite" aria-atomic="true">
            <div><dt>{s('seconds')}</dt><dd data-testid="ts-back-s"><strong>{Math.floor(back.getTime() / 1000)}</strong></dd></div>
            <div><dt>{s('milliseconds')}</dt><dd data-testid="ts-back-ms">{back.getTime()}</dd></div>
          </dl>
        ) : <p className="muted">{s('toTs.invalid')}</p>}
      </Card>
    </div>
  );
}
