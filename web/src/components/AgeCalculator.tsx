'use client';

import { useState } from 'react';
import { ageBetween, daysBetween, longDate, nextBirthday, parseDate, todayISO } from '@/lib/dates/age';
import { Card, Field } from './CalcParts';

export function AgeCalculator() {
  const [birth, setBirth] = useState('');
  const [onDate, setOnDate] = useState('');
  const [today, setToday] = useState('');

  const b = parseDate(birth);
  const o = parseDate(onDate || today);
  const negative = b && o ? daysBetween(b, o) < 0 : false;
  const age = b && o && !negative ? ageBetween(b, o) : null;
  const next = b && o && !negative ? nextBirthday(b, o) : null;

  return (
    <div className="calc-grid">
      <Card title="Your date of birth">
        <div className="controls">
          <Field label="Date of birth" type="date" value={birth} onChange={(v) => { setBirth(v); setToday(todayISO()); }} />
          <Field label="Age at" hint="(leave empty for today)" type="date" value={onDate} onChange={(v) => { setOnDate(v); setToday(todayISO()); }} />
        </div>
        {negative && <p className="error" role="status">The date of birth must be before the &quot;Age at&quot; date.</p>}
        {!b && birth !== '' && <p className="error" role="status">Please enter a valid date.</p>}
      </Card>
      <Card title="Your age">
        {age ? (
          <div role="status" aria-live="polite">
            <p className="calc-result" data-testid="age-main"><strong>{age.years}</strong> years, <strong>{age.months}</strong> months, <strong>{age.days}</strong> days</p>
            <ul className="plain-list">
              <li>Total months: <strong data-testid="age-months">{age.totalMonths.toLocaleString('en-US')}</strong></li>
              <li>Total weeks: <strong data-testid="age-weeks">{age.totalWeeks.toLocaleString('en-US')}</strong></li>
              <li>Total days: <strong data-testid="age-days">{age.totalDays.toLocaleString('en-US')}</strong></li>
            </ul>
            {next && (
              <p data-testid="age-next">
                {next.daysUntil === 0 ? <>Today is the birthday! Turning <strong>{next.turning}</strong>.</> : <>Next birthday: <strong>{longDate(next.date)}</strong>, turning {next.turning}, in <strong>{next.daysUntil}</strong> {next.daysUntil === 1 ? 'day' : 'days'}.</>}
              </p>
            )}
          </div>
        ) : (
          <p className="muted">Enter a date of birth to see the result.</p>
        )}
      </Card>
    </div>
  );
}
