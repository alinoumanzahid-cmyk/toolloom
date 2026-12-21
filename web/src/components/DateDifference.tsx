'use client';

import { useState } from 'react';
import { useScreen } from '@/i18n/Screen';
import { parseDate } from '@/lib/dates/age';
import { dateDifference } from '@/lib/dates/diff';
import { Card, Field } from './CalcParts';

const n = (x: number) => x.toLocaleString('en-US');

export function DateDifference() {
  const { s, p } = useScreen();
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const a = parseDate(from), b = parseDate(to);
  const r = a && b ? dateDifference(a, b) : null;
  const bad = (from !== '' && !a) || (to !== '' && !b);

  return (
    <div className="calc-grid">
      <Card title={s('chooseDates')}>
        <div className="controls">
          <Field label={s('startDate')} type="date" value={from} onChange={setFrom} />
          <Field label={s('endDate')} type="date" value={to} onChange={setTo} />
        </div>
        {bad && <p className="error" role="status">{s('invalidDates')}</p>}
      </Card>
      <Card title={s('theDifference')}>
        {r ? (
          <div role="status" aria-live="polite">
            <p className="calc-result" data-testid="dd-main">{s('result.main', { years: p('unit.year', r.years, { n: n(r.years) }), months: p('unit.month', r.months, { n: n(r.months) }), days: p('unit.day', r.days, { n: n(r.days) }) })}</p>
            {r.swapped && <p className="muted note">{s('swapped')}</p>}
            <dl className="result-list">
              <div><dt>{s('totalDays')}</dt><dd data-testid="dd-days">{n(r.totalDays)}</dd></div>
              <div><dt>{s('weeksAndDays')}</dt><dd data-testid="dd-weeks">{s('result.weeks', { weeks: p('unit.week', r.totalWeeks, { n: n(r.totalWeeks) }), days: p('unit.day', r.remainderDays, { n: n(r.remainderDays) }) })}</dd></div>
              <div><dt>{s('totalMonths')}</dt><dd data-testid="dd-months">{n(r.totalMonths)}</dd></div>
              <div><dt>{s('weekdays')}</dt><dd data-testid="dd-weekdays">{n(r.weekdays)}</dd></div>
            </dl>
            <p className="muted note">{s('note')}</p>
          </div>
        ) : (
          <p className="muted">{s('empty')}</p>
        )}
      </Card>
    </div>
  );
}
