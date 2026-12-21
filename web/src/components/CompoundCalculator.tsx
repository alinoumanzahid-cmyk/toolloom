'use client';

import { useState } from 'react';
import { compound } from '@/lib/finance/compound';
import { formatMoney } from '@/lib/finance/money';
import { useScreen } from '@/i18n/Screen';
import { Card, Field, num } from './CalcParts';

const FREQ = [12, 4, 2, 1];

export function CompoundCalculator() {
  const { s } = useScreen();
  const freqLabel: Record<number, string> = { 12: s('freq.12'), 4: s('freq.4'), 2: s('freq.2'), 1: s('freq.1') };
  const [principal, setPrincipal] = useState('1000');
  const [rate, setRate] = useState('5');
  const [years, setYears] = useState('10');
  const [perYear, setPerYear] = useState(12);
  const [monthly, setMonthly] = useState('');

  const p = num(principal), r = num(rate), y = num(years), m = monthly.trim() === '' ? 0 : num(monthly);
  let error = '';
  if (p !== null && p < 0) error = s('error.principalNegative');
  else if (r !== null && (r < 0 || r > 100)) error = s('error.rateRange');
  else if (y !== null && (y <= 0 || y > 100)) error = s('error.yearsRange');
  else if (m !== null && m < 0) error = s('error.monthlyNegative');
  else if (m === null) error = s('error.monthlyNaN');
  const res = !error && p !== null && r !== null && y !== null && m !== null ? compound(p, r, y, perYear, m) : null;

  return (
    <>
      <div className="calc-grid">
        <Card title={s('card.savings')}>
          <div className="controls">
            <Field label={s('field.principal')} value={principal} onChange={setPrincipal} />
            <Field label={s('field.rate')} value={rate} onChange={setRate} />
            <Field label={s('field.years')} value={years} onChange={setYears} />
            <Field label={s('field.monthly')} hint={s('field.monthlyHint')} value={monthly} onChange={setMonthly} />
            <label className="field">
              <span>{s('field.frequency')}</span>
              <select value={perYear} onChange={(e) => setPerYear(Number(e.target.value))}>
                {FREQ.map((n) => <option key={n} value={n}>{freqLabel[n]}</option>)}
              </select>
            </label>
          </div>
          {error && <p className="error" role="status">{error}</p>}
        </Card>
        <Card title={s('card.balance')}>
          {res ? (
            <dl className="result-list" role="status" aria-live="polite">
              <div><dt>{s('result.final')}</dt><dd data-testid="ci-final"><strong>{formatMoney(res.final)}</strong></dd></div>
              <div><dt>{s('result.contributed')}</dt><dd data-testid="ci-contributed">{formatMoney(res.contributed)}</dd></div>
              <div><dt>{s('result.interest')}</dt><dd data-testid="ci-interest">{formatMoney(res.interest)}</dd></div>
            </dl>
          ) : (
            <p className="muted">{s('result.empty')}</p>
          )}
        </Card>
      </div>
      {res && (
        <section className="schedule" aria-label={s('schedule.label')}>
          <details>
            <summary>{s('schedule.summary')}</summary>
            <div className="table-wrap">
              <table>
                <thead><tr><th scope="col">{s('schedule.year')}</th><th scope="col">{s('schedule.balance')}</th></tr></thead>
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
