'use client';

import { Fragment, useState, type ReactNode } from 'react';
import { useScreen } from '@/i18n/Screen';
import { ageBetween, daysBetween, longDate, nextBirthday, parseDate, todayISO } from '@/lib/dates/age';
import { Card, Field } from './CalcParts';

function rich(text: string, values: Record<string, ReactNode>): ReactNode {
  return text.split(/(\{\w+\})/).map((part, i) => {
    const m = /^\{(\w+)\}$/.exec(part);
    return m && m[1] in values ? <Fragment key={i}>{values[m[1]]}</Fragment> : part;
  });
}

export function AgeCalculator() {
  const { s } = useScreen();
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
      <Card title={s('birthCardTitle')}>
        <div className="controls">
          <Field label={s('birthLabel')} type="date" value={birth} onChange={(v) => { setBirth(v); setToday(todayISO()); }} />
          <Field label={s('ageAtLabel')} hint={s('ageAtHint')} type="date" value={onDate} onChange={(v) => { setOnDate(v); setToday(todayISO()); }} />
        </div>
        {negative && <p className="error" role="status">{s('error.order')}</p>}
        {!b && birth !== '' && <p className="error" role="status">{s('error.invalid')}</p>}
      </Card>
      <Card title={s('ageCardTitle')}>
        {age ? (
          <div role="status" aria-live="polite">
            <p className="calc-result" data-testid="age-main">{rich(s('result'), { years: <strong>{age.years}</strong>, months: <strong>{age.months}</strong>, days: <strong>{age.days}</strong> })}</p>
            <ul className="plain-list">
              <li>{rich(s('totalMonths'), { n: <strong data-testid="age-months">{age.totalMonths.toLocaleString('en-US')}</strong> })}</li>
              <li>{rich(s('totalWeeks'), { n: <strong data-testid="age-weeks">{age.totalWeeks.toLocaleString('en-US')}</strong> })}</li>
              <li>{rich(s('totalDays'), { n: <strong data-testid="age-days">{age.totalDays.toLocaleString('en-US')}</strong> })}</li>
            </ul>
            {next && (
              <p data-testid="age-next">
                {next.daysUntil === 0
                  ? rich(s('birthdayToday'), { turning: <strong>{next.turning}</strong> })
                  : rich(next.daysUntil === 1 ? s('nextBirthdayOne') : s('nextBirthdayOther'), { date: <strong>{longDate(next.date)}</strong>, turning: next.turning, n: <strong>{next.daysUntil}</strong> })}
              </p>
            )}
          </div>
        ) : (
          <p className="muted">{s('empty')}</p>
        )}
      </Card>
    </div>
  );
}
