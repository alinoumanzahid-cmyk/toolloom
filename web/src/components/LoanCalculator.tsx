'use client';

import { useMemo, useState } from 'react';
import { formatMoney } from '@/lib/finance/money';
import { MAX_MONTHS, loan, yearlySummary } from '@/lib/finance/loan';
import { useScreen } from '@/i18n/Screen';
import { Card, Field, num } from './CalcParts';

export function LoanCalculator() {
  const { s } = useScreen();
  const [amount, setAmount] = useState('100000');
  const [rate, setRate] = useState('6');
  const [term, setTerm] = useState('30');
  const [unit, setUnit] = useState<'years' | 'months'>('years');

  const a = num(amount), r = num(rate), t = num(term);
  const months = t === null ? null : Math.round(unit === 'years' ? t * 12 : t);
  let error = '';
  if (a !== null && a <= 0) error = s('error.amountZero');
  else if (r !== null && (r < 0 || r > 100)) error = s('error.rateRange');
  else if (months !== null && (months < 1 || months > MAX_MONTHS)) error = s('error.termRange', { years: MAX_MONTHS / 12 });
  else if (a !== null && a > 1e12) error = s('error.tooLarge');

  const result = useMemo(
    () => (a !== null && r !== null && months !== null && !error ? loan(a, r, months) : null),
    [a, r, months, error],
  );
  const years = useMemo(() => (result ? yearlySummary(result.rows) : []), [result]);

  return (
    <div>
      <div className="calc-grid">
        <Card title={s('details.title')}>
          <div className="controls">
            <Field label={s('label.amount')} value={amount} onChange={setAmount} />
            <Field label={s('label.rate')} value={rate} onChange={setRate} />
            <Field label={s('label.term')} value={term} onChange={setTerm} />
            <label className="field">
              <span>{s('label.unit')}</span>
              <select value={unit} onChange={(e) => setUnit(e.target.value as 'years' | 'months')}>
                <option value="years">{s('unit.years')}</option>
                <option value="months">{s('unit.months')}</option>
              </select>
            </label>
          </div>
          {error && <p className="error" role="status">{error}</p>}
        </Card>
        <Card title={s('repayment.title')}>
          {result ? (
            <div role="status" aria-live="polite">
              <p className="calc-result">{s('monthlyPayment')} <strong data-testid="loan-monthly">{formatMoney(result.monthly)}</strong></p>
              <dl className="result-list">
                <div><dt>{s('totalInterest')}</dt><dd data-testid="loan-interest">{formatMoney(result.totalInterest)}</dd></div>
                <div><dt>{s('totalRepaid')}</dt><dd data-testid="loan-total">{formatMoney(result.totalPayment)}</dd></div>
              </dl>
              <p className="muted note">{s('estimateNote')}</p>
            </div>
          ) : (
            <p className="muted">{s('enterPrompt')}</p>
          )}
        </Card>
      </div>

      {result && (
        <div className="schedule">
          <h2>{s('schedule.title')}</h2>
          <div className="table-wrap">
            <table>
              <caption className="visually-hidden">{s('schedule.yearlyCaption')}</caption>
              <thead><tr><th scope="col">{s('col.year')}</th><th scope="col">{s('col.paid')}</th><th scope="col">{s('col.interest')}</th><th scope="col">{s('col.principal')}</th><th scope="col">{s('col.balance')}</th></tr></thead>
              <tbody>
                {years.map((y) => (
                  <tr key={y.year}><th scope="row">{y.year}</th><td>{formatMoney(y.payment)}</td><td>{formatMoney(y.interest)}</td><td>{formatMoney(y.principal)}</td><td>{formatMoney(y.balance)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <details>
            <summary>{s('schedule.showAll', { n: result.rows.length })}</summary>
            <div className="table-wrap">
              <table>
                <caption className="visually-hidden">{s('schedule.monthlyCaption')}</caption>
                <thead><tr><th scope="col">{s('col.month')}</th><th scope="col">{s('col.payment')}</th><th scope="col">{s('col.interest')}</th><th scope="col">{s('col.principal')}</th><th scope="col">{s('col.balance')}</th></tr></thead>
                <tbody>
                  {result.rows.map((m) => (
                    <tr key={m.month}><th scope="row">{m.month}</th><td>{formatMoney(m.payment)}</td><td>{formatMoney(m.interest)}</td><td>{formatMoney(m.principal)}</td><td>{formatMoney(m.balance)}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </div>
      )}
    </div>
  );
}
