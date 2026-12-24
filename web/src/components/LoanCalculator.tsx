'use client';

import { useMemo, useState } from 'react';
import { ACCOUNT_CURRENCIES, formatAccountMoney, formatMoney as plainMoney } from '@/lib/finance/money';
import { run } from '@/lib/finance/loanplus';
import { LoanScheduleExport } from './LoanScheduleExport';
import { MAX_MONTHS, loan, yearlySummary } from '@/lib/finance/loan';
import { useScreen } from '@/i18n/Screen';
import { Card, Field, num, numOrZero } from './CalcParts';

export function LoanCalculator() {
  const { s, locale } = useScreen();
  const [currency,setCurrency]=useState('');
  const [extra,setExtra]=useState('0');
  const formatMoney=(value:number)=>currency?formatAccountMoney(value,locale,currency):plainMoney(value);
  const [amount, setAmount] = useState('100000');
  const [rate, setRate] = useState('6');
  const [term, setTerm] = useState('30');
  const [unit, setUnit] = useState<'years' | 'months'>('years');

  const a = num(amount), r = num(rate), t = num(term), extraAmount = numOrZero(extra);
  const months = t === null ? null : Math.round(unit === 'years' ? t * 12 : t);
  let error = '';
  if (a !== null && a <= 0) error = s('error.amountZero');
  else if (r !== null && (r < 0 || r > 100)) error = s('error.rateRange');
  else if (months !== null && (months < 1 || months > MAX_MONTHS)) error = s('error.termRange', { years: MAX_MONTHS / 12 });
  else if (a !== null && a > 1e12) error = s('error.tooLarge');
  else if (extraAmount === null || extraAmount < 0 || extraAmount > 1e12) error=s('loan.extraError');

  const base = useMemo(
    () => (a !== null && r !== null && months !== null && !error ? loan(a, r, months) : null),
    [a, r, months, error],
  );
  const faster = base && extraAmount !== null && extraAmount>0 ? run(a!,r!,base.monthly+extraAmount,months!) : null;
  const result = base && faster ? {...base,totalPayment:faster.totalPaid,totalInterest:faster.totalInterest,rows:faster.rows}:base;
  const years = result ? yearlySummary(result.rows) : [];

  return (
    <div>
      <div className="calc-grid">
        <Card title={s('details.title')}>
          <div className="controls">
            <label className="field"><span>{s('forex.currency')}</span><select value={currency} onChange={event=>setCurrency(event.target.value)}><option value="">{s('loan.currencyDefault')}</option>{ACCOUNT_CURRENCIES.map(code=><option key={code}>{code}</option>)}</select></label>
            <Field label={s('label.amount')} value={amount} onChange={setAmount} />
            <Field label={s('extra')} value={extra} onChange={setExtra} />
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
                {faster && base && <><div><dt>{s('loan.actualPayment')}</dt><dd>{formatMoney(base.monthly+extraAmount!)}</dd></div><div><dt>{s('saved')}</dt><dd data-testid="loan-saved">{formatMoney(base.totalInterest-faster.totalInterest)}</dd></div><div><dt>{s('loan.monthsSaved')}</dt><dd>{base.rows.length-faster.rows.length}</dd></div></>}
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
          <LoanScheduleExport rows={result.rows} currency={currency} filename="loan-emi-schedule.csv"/>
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
