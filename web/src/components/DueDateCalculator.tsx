'use client';

import { useState } from 'react';
import { checkDueDate, dueDate } from '@/lib/dates/duedate';

const today = () => new Date().toISOString().slice(0, 10);
const nice = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const ORD = ['first', 'second', 'third'];

export function DueDateCalculator() {
  const [lmp, setLmp] = useState('');
  const [cycle, setCycle] = useState('28');
  const now = today();
  const error = lmp ? checkDueDate(lmp, Number(cycle), now) : '';
  const r = lmp && !error ? dueDate(lmp, Number(cycle), now) : null;

  return (
    <div className="calc-grid">
      <section className="calc-card" aria-label="Your dates">
        <h2>Your dates</h2>
        <div className="controls">
          <label className="field"><span>First day of your last period</span>
            <input type="date" value={lmp} max={now} onChange={(e) => setLmp(e.target.value)} />
          </label>
          <label className="field"><span>Average cycle length (days)</span>
            <input type="number" min={20} max={45} value={cycle} onChange={(e) => setCycle(e.target.value)} />
          </label>
        </div>
        <p className="muted"><small>Most cycles are 28 days. If yours is longer or shorter, enter it for a better estimate.</small></p>
      </section>
      <section className="calc-card" aria-label="Result">
        <h2>Result</h2>
        {error ? <p className="error" role="status">{error}</p> : r ? (
          <div role="status" aria-live="polite">
            <p className="muted">Estimated due date</p>
            <p className="big-result" data-testid="due-date">{nice(r.dueDate)}</p>
            <dl className="result-list">
              <div><dt>You are now</dt><dd data-testid="due-weeks">{r.weeks} weeks {r.days} {r.days === 1 ? 'day' : 'days'}</dd></div>
              <div><dt>Trimester</dt><dd data-testid="due-tri">The {ORD[r.trimester - 1]} trimester</dd></div>
              <div><dt>{r.daysLeft >= 0 ? 'Days to go' : 'Days past the due date'}</dt><dd>{Math.abs(r.daysLeft)}</dd></div>
              <div><dt>Estimated conception</dt><dd>{nice(r.conception)}</dd></div>
            </dl>
            <p className="muted"><small>Only about 5% of babies arrive on the due date. A normal birth can happen from 37 to 42 weeks. This is an estimate, not medical advice. Your midwife or doctor will confirm your date, often with a scan.</small></p>
          </div>
        ) : <p className="muted">Pick the first day of your last period to see your due date.</p>}
      </section>
    </div>
  );
}
