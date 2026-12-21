'use client';

import { useState } from 'react';
import { daysBetween, parseDate } from '@/lib/dates/age';
import { ZONES, convertZone, formatInZone, formatOffset, parseDateAndTime, type Zone } from '@/lib/dates/zone';
import { Card, Field } from './CalcParts';
import { useScreen } from '@/i18n/Screen';

export function TimeZoneConverter() {
  const { s } = useScreen();
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [from, setFrom] = useState('UTC');
  const [extra, setExtra] = useState<Zone[]>([]);

  const zones = [...extra, ...ZONES];
  const valid = parseDateAndTime(date, time) !== null;
  const src = parseDate(date);

  const useMine = () => {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz && !zones.some((z) => z.id === tz)) setExtra([{ id: tz, label: s('yourDevice', { tz: tz.replace(/_/g, ' ') }) }]);
    if (tz) setFrom(tz);
  };
  const useNow = () => {
    const n = formatInZone(Date.now(), from);
    setDate(n.date);
    setTime(n.time);
  };

  return (
    <div>
      <Card title={s('card.title')}>
        <div className="controls">
          <Field label={s('field.date')} type="date" value={date} onChange={setDate} />
          <Field label={s('field.time')} type="time" value={time} onChange={setTime} />
          <label className="field">
            <span>{s('field.timeZone')}</span>
            <select value={from} onChange={(e) => setFrom(e.target.value)}>
              {zones.map((z) => <option key={z.id} value={z.id}>{z.label}</option>)}
            </select>
          </label>
        </div>
        <div className="actions">
          <button type="button" className="btn" onClick={useMine}>{s('useMine')}</button>
          <button type="button" className="btn" onClick={useNow}>{s('useNow')}</button>
        </div>
        {(date !== '' || time !== '') && !valid && <p className="error" role="status">{s('error.invalid')}</p>}
      </Card>
      {valid && src && (
        <div className="schedule">
          <h2>{s('result.title')}</h2>
          <div className="table-wrap">
            <table>
              <thead><tr><th scope="col">{s('col.city')}</th><th scope="col">{s('col.time')}</th><th scope="col">{s('col.date')}</th><th scope="col">{s('col.offset')}</th></tr></thead>
              <tbody>
                {zones.map((z) => {
                  const r = convertZone(date, time, from, z.id)!;
                  const diff = daysBetween(src, parseDate(r.date)!);
                  return (
                    <tr key={z.id} data-testid={`tz-${z.id.replace(/[^A-Za-z]/g, '-')}`}>
                      <th scope="row">{z.label}</th>
                      <td>{r.time}</td>
                      <td>{r.date}{diff !== 0 && <small className="muted">{s('dayDiff', { diff: `${diff > 0 ? '+' : ''}${diff}` })}</small>}</td>
                      <td>{formatOffset(r.offsetMinutes)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
