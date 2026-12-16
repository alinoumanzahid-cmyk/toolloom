'use client';

import { useState } from 'react';
import { compound } from '@/lib/finance/compound';
import { formatMoney } from '@/lib/finance/money';
import { Card, Field, num } from './CalcParts';

const FREQ = [{ n: 12, label: 'Monthly' }, { n: 4, label: 'Quarterly' }, { n: 2, label: 'Half-yearly' }, { n: 1, label: 'Yearly' }];

export function CompoundCalculator() {
  const [principal, setPrincipal] = useState('1000');
  const [rate, setRate] = useState('5');
  const [years, setYears] = useState('10');
  const [perYear, setPerYear] = useState(12);
  const [monthly, setMonthly] = useState('');

  const p = num(principal), r = num(rate), y = num(years), m = monthly.trim() === '' ? 0 : num(monthly);
  let error = '';
  if (p !== null && p < 0) error = 'The starting amount cannot be negative.';
  else if (r !== null && (r < 0 || r > 100)) error = 'The interest rate must be between 0 and 100.';
  else if (y !== null && (y <= 0 || y > 100)) error = 'The number of years must be above 0 and no more than 100.';
  else if (m !== null && m < 0) error = 'The monthly deposit cannot be negative.';
  else if (m === null) error = 'The monthly deposit must be a number.';
  const res = !error && p !== null && r !== null && y !== null && m !== null ? compound(p, r, y, perYear, m) : null;

  return (
    <>
      <div className="calc-grid">
        <Card title="Your savings">
          <div className="controls">
            <Field label="Starting amount" value={principal} onChange={setPrincipal} />
            <Field label="Interest rate per year (%)" value={rate} onChange={setRate} />
            <Field label="Number of years" value={years} onChange={setYears} />
            <Field label="Monthly deposit" hint="optional" value={monthly} onChange={setMonthly} />
            <label className="field">
              <span>Interest is added</span>
              <select value={perYear} onChange={(e) => setPerYear(Number(e.target.value))}>
                {FREQ.map((f) => <option key={f.n} value={f.n}>{f.label}</option>)}
              </select>
            </label>
          </div>
          {error && <p className="error" role="status">{error}</p>}
        </Card>
        <Card title="Your balance">
          {res ? (
            <dl className="result-list" role="status" aria-live="polite">
              <div><dt>Final balance</dt><dd data-testid="ci-final"><strong>{formatMoney(res.final)}</strong></dd></div>
              <div><dt>Total you put in</dt><dd data-testid="ci-contributed">{formatMoney(res.contributed)}</dd></div>
              <div><dt>Interest earned</dt><dd data-testid="ci-interest">{formatMoney(res.interest)}</dd></div>
            </dl>
          ) : (
            <p className="muted">Enter the starting amount, rate and years.</p>
          )}
        </Card>
      </div>
      {res && (
        <section className="schedule" aria-label="Year by year">
          <details>
            <summary>Year-by-year balance</summary>
            <div className="table-wrap">
              <table>
                <thead><tr><th scope="col">Year</th><th scope="col">Balance at end of year</th></tr></thead>
                <tbody>
                  {res.yearly.map((b, i) => <tr key={i}><th scope="row">{i + 1}</th><td>{formatMoney(b)}</td></tr>)}
                </tbody>
              </table>
            </div>
          </details>
        </section>
      )}
    </>
  );
}
