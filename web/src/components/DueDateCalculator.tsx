'use client';

import { useState } from 'react';
import { checkDueDate, dueDate } from '@/lib/dates/duedate';
import { useScreen } from '@/i18n/Screen';

const today = () => new Date().toISOString().slice(0, 10);
const nice = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const ERR: Record<string, string> = {
  'Enter the first day of your last period.': 'error.enterLmp',
  'The cycle length must be a whole number from 20 to 45 days.': 'error.cycle',
  'The date of your last period cannot be in the future.': 'error.future',
  'That date is more than 300 days ago. Check the year.': 'error.old',
};

export function DueDateCalculator() {
  const { s, p } = useScreen();
  const [lmp, setLmp] = useState('');
  const [cycle, setCycle] = useState('28');
  // s('trimester.1') s('trimester.2') s('trimester.3') s('error.enterLmp') s('error.cycle') s('error.future') s('error.old')
  const now = today();
  const error = lmp ? checkDueDate(lmp, Number(cycle), now) : '';
  const r = lmp && !error ? dueDate(lmp, Number(cycle), now) : null;

  return (
    <div className="calc-grid">
      <section className="calc-card" aria-label={s('yourDates')}>
        <h2>{s('yourDates')}</h2>
        <div className="controls">
          <label className="field"><span>{s('lmp')}</span>
            <input type="date" value={lmp} max={now} onChange={(e) => setLmp(e.target.value)} />
          </label>
          <label className="field"><span>{s('cycle')}</span>
            <input type="number" min={20} max={45} value={cycle} onChange={(e) => setCycle(e.target.value)} />
          </label>
        </div>
        <p className="muted"><small>{s('cycleHint')}</small></p>
      </section>
      <section className="calc-card" aria-label={s('result')}>
        <h2>{s('result')}</h2>
        {error ? <p className="error" role="status">{ERR[error] ? s(ERR[error]) : error}</p> : r ? (
          <div role="status" aria-live="polite">
            <p className="muted">{s('estimatedDue')}</p>
            <p className="big-result" data-testid="due-date">{nice(r.dueDate)}</p>
            <dl className="result-list">
              <div><dt>{s('youAreNow')}</dt><dd data-testid="due-weeks">{p('weeksDays', r.days, { weeks: r.weeks })}</dd></div>
              <div><dt>{s('trimester')}</dt><dd data-testid="due-tri">{s(`trimester.${r.trimester}`)}</dd></div>
              <div><dt>{r.daysLeft >= 0 ? s('daysToGo') : s('daysPast')}</dt><dd>{Math.abs(r.daysLeft)}</dd></div>
              <div><dt>{s('conception')}</dt><dd>{nice(r.conception)}</dd></div>
            </dl>
            <p className="muted"><small>{s('note')}</small></p>
          </div>
        ) : <p className="muted">{s('prompt')}</p>}
      </section>
    </div>
  );
}
