'use client';

import { useMemo, useState } from 'react';
import { formatMoney } from '@/lib/finance/money';
import { MAX_MONTHS, loan, yearlySummary } from '@/lib/finance/loan';
import { Card, Field, num } from './CalcParts';

export function LoanCalculator() {
  const [amount, setAmount] = useState('100000');
  const [rate, setRate] = useState('6');
  const [term, setTerm] = useState('30');
  const [unit, setUnit] = useState<'years' | 'months'>('years');

  const a = num(amount), r = num(rate), t = num(term);
  const months = t === null ? null : Math.round(unit === 'years' ? t * 12 : t);
  let error = '';
  if (a !== null && a <= 0) error = 'The loan amount must be above zero.';
  else if (r !== null && (r < 0 || r > 100)) error = 'The interest rate must be between 0 and 100%.';
  else if (months !== null && (months < 1 || months > MAX_MONTHS)) error = `The term must be between 1 month and ${MAX_MONTHS / 12} years.`;
  else if (a !== null && a > 1e12) error = 'That amount is too large.';

  const result = useMemo(
    () => (a !== null && r !== null && months !== null && !error ? loan(a, r, months) : null),
    [a, r, months, error],
  );
  const years = useMemo(() => (result ? yearlySummary(result.rows) : []), [result]);

  return (
    <div>
      <div className="calc-grid">
        <Card title="Loan details">
          <div className="controls">
            <Field label="Loan amount" value={amount} onChange={setAmount} />
            <Field label="Interest rate per year (%)" value={rate} onChange={setRate} />
            <Field label="Loan term" value={term} onChange={setTerm} />
            <label className="field">
              <span>Term unit</span>
              <select value={unit} onChange={(e) => setUnit(e.target.value as 'years' | 'months')}>
                <option value="years">Years</option>
                <option value="months">Months</option>
              </select>
            </label>
          </div>
          {error && <p className="error" role="status">{error}</p>}
        </Card>
        <Card title="Your repayment">
          {result ? (
            <div role="status" aria-live="polite">
              <p className="calc-result">Monthly payment: <strong data-testid="loan-monthly">{formatMoney(result.monthly)}</strong></p>
              <dl className="result-list">
                <div><dt>Total interest</dt><dd data-testid="loan-interest">{formatMoney(result.totalInterest)}</dd></div>
                <div><dt>Total repaid</dt><dd data-testid="loan-total">{formatMoney(result.totalPayment)}</dd></div>
              </dl>
              <p className="muted note">Estimate only. Your lender&apos;s figures may differ slightly.</p>
            </div>
          ) : (
            <p className="muted">Enter the amount, rate and term.</p>
          )}
        </Card>
      </div>

      {result && (
        <div className="schedule">
          <h2>Repayment schedule</h2>
          <div className="table-wrap">
            <table>
              <caption className="visually-hidden">Yearly summary</caption>
              <thead><tr><th scope="col">Year</th><th scope="col">Paid</th><th scope="col">Interest</th><th scope="col">Principal</th><th scope="col">Balance</th></tr></thead>
              <tbody>
                {years.map((y) => (
                  <tr key={y.year}><th scope="row">{y.year}</th><td>{formatMoney(y.payment)}</td><td>{formatMoney(y.interest)}</td><td>{formatMoney(y.principal)}</td><td>{formatMoney(y.balance)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <details>
            <summary>Show every monthly payment ({result.rows.length})</summary>
            <div className="table-wrap">
              <table>
                <caption className="visually-hidden">Monthly payments</caption>
                <thead><tr><th scope="col">Month</th><th scope="col">Payment</th><th scope="col">Interest</th><th scope="col">Principal</th><th scope="col">Balance</th></tr></thead>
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
