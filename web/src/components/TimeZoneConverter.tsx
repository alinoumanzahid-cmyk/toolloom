'use client';

import { useState } from 'react';
import { daysBetween, parseDate } from '@/lib/dates/age';
import { ZONES, convertZone, formatInZone, formatOffset, parseDateAndTime, type Zone } from '@/lib/dates/zone';
import { Card, Field } from './CalcParts';

export function TimeZoneConverter() {
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [from, setFrom] = useState('UTC');
  const [extra, setExtra] = useState<Zone[]>([]);

  const zones = [...extra, ...ZONES];
  const valid = parseDateAndTime(date, time) !== null;
  const src = parseDate(date);

  const useMine = () => {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz && !zones.some((z) => z.id === tz)) setExtra([{ id: tz, label: `${tz.replace(/_/g, ' ')} (your device)` }]);
    if (tz) setFrom(tz);
  };
  const useNow = () => {
    const n = formatInZone(Date.now(), from);
    setDate(n.date);
    setTime(n.time);
  };

  return (
    <div>
      <Card title="Date, time and zone">
        <div className="controls">
          <Field label="Date" type="date" value={date} onChange={setDate} />
          <Field label="Time" type="time" value={time} onChange={setTime} />
          <label className="field">
            <span>Time zone</span>
            <select value={from} onChange={(e) => setFrom(e.target.value)}>
              {zones.map((z) => <option key={z.id} value={z.id}>{z.label}</option>)}
            </select>
          </label>
        </div>
        <div className="actions">
          <button type="button" className="btn" onClick={useMine}>Use my time zone</button>
          <button type="button" className="btn" onClick={useNow}>Use the current time</button>
        </div>
        {(date !== '' || time !== '') && !valid && <p className="error" role="status">Enter a valid date and time.</p>}
      </Card>
      {valid && src && (
        <div className="schedule">
          <h2>The same moment around the world</h2>
          <div className="table-wrap">
            <table>
              <thead><tr><th scope="col">City</th><th scope="col">Time</th><th scope="col">Date</th><th scope="col">Offset</th></tr></thead>
              <tbody>
                {zones.map((z) => {
                  const r = convertZone(date, time, from, z.id)!;
                  const diff = daysBetween(src, parseDate(r.date)!);
                  return (
                    <tr key={z.id} data-testid={`tz-${z.id.replace(/[^A-Za-z]/g, '-')}`}>
                      <th scope="row">{z.label}</th>
                      <td>{r.time}</td>
                      <td>{r.date}{diff !== 0 && <small className="muted"> ({diff > 0 ? '+' : ''}{diff} day)</small>}</td>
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
