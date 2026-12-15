'use client';

import { useState } from 'react';
import { parseDate } from '@/lib/dates/age';
import { dateDifference } from '@/lib/dates/diff';
import { Card, Field } from './CalcParts';

const n = (x: number) => x.toLocaleString('en-US');
const plural = (x: number, w: string) => `${n(x)} ${w}${x === 1 ? '' : 's'}`;

export function DateDifference() {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const a = parseDate(from), b = parseDate(to);
  const r = a && b ? dateDifference(a, b) : null;
  const bad = (from !== '' && !a) || (to !== '' && !b);

  return (
    <div className="calc-grid">
      <Card title="Choose two dates">
        <div className="controls">
          <Field label="Start date" type="date" value={from} onChange={setFrom} />
          <Field label="End date" type="date" value={to} onChange={setTo} />
        </div>
        {bad && <p className="error" role="status">Please enter valid dates.</p>}
      </Card>
      <Card title="The difference">
        {r ? (
          <div role="status" aria-live="polite">
            <p className="calc-result" data-testid="dd-main">{plural(r.years, 'year')}, {plural(r.months, 'month')}, {plural(r.days, 'day')}</p>
            {r.swapped && <p className="muted note">The end date is before the start date, so the dates were swapped.</p>}
            <dl className="result-list">
              <div><dt>Total days</dt><dd data-testid="dd-days">{n(r.totalDays)}</dd></div>
              <div><dt>Weeks and days</dt><dd data-testid="dd-weeks">{plural(r.totalWeeks, 'week')}, {plural(r.remainderDays, 'day')}</dd></div>
              <div><dt>Total months</dt><dd data-testid="dd-months">{n(r.totalMonths)}</dd></div>
              <div><dt>Weekdays (Mon to Fri)</dt><dd data-testid="dd-weekdays">{n(r.weekdays)}</dd></div>
            </dl>
            <p className="muted note">Counts from the start date up to, but not including, the end date. Public holidays are not removed.</p>
          </div>
        ) : (
          <p className="muted">Enter both dates to see the difference.</p>
        )}
      </Card>
    </div>
  );
}
