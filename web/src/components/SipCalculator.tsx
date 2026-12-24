'use client';

import { useState } from 'react';
import { sipProjection } from '@/lib/finance/growth';
import { ACCOUNT_CURRENCIES, formatAccountMoney } from '@/lib/finance/money';
import { useScreen } from '@/i18n/Screen';
import { Card, Field, num, numOrZero } from './CalcParts';
import { GrowthSchedule } from './GrowthSchedule';

export function SipCalculator() {
  const { s, locale } = useScreen();
  const [currency, setCurrency] = useState('USD');
  const [initial, setInitial] = useState('0');
  const [deposit, setDeposit] = useState('5000');
  const [rate, setRate] = useState('12');
  const [years, setYears] = useState('10');
  const [months, setMonths] = useState('0');
  const [stepUp, setStepUp] = useState('0');
  const [inflation, setInflation] = useState('0');
  const [interval, setInterval] = useState(1);
  const [beginning, setBeginning] = useState(true);

  const principal = numOrZero(initial), contribution = num(deposit), annualReturn = num(rate);
  const yearCount = num(years), monthCount = numOrZero(months), step = numOrZero(stepUp), inflationRate = numOrZero(inflation);
  const duration = (yearCount ?? 0) * 12 + (monthCount ?? 0);
  const valid = principal !== null && principal >= 0 && principal <= 1e12 &&
    contribution !== null && contribution >= 0 && contribution <= 1e12 &&
    annualReturn !== null && annualReturn >= -100 && annualReturn <= 100 &&
    yearCount !== null && Number.isInteger(yearCount) && yearCount >= 0 &&
    monthCount !== null && Number.isInteger(monthCount) && monthCount >= 0 && monthCount <= 11 &&
    duration >= 1 && duration <= 1200 && step !== null && step >= 0 && step <= 100 &&
    inflationRate !== null && inflationRate > -100 && inflationRate <= 100;
  const rows = valid ? sipProjection(principal, annualReturn / 12, duration, contribution, interval, beginning, step) : [];
  const last = rows.at(-1);
  const real = last && inflationRate !== null ? last.balance / (1 + inflationRate / 100) ** (duration / 12) : 0;
  const result = last && Number.isFinite(real) && Math.max(last.balance, last.contributed, real) <= 1e15 ? last : null;
  const money = (n: number) => formatAccountMoney(n, locale, currency);

  return (
    <>
      <div className="calc-grid">
        <Card title={s('details')}>
          <div className="controls">
            <label className="field"><span>{s('forex.currency')}</span>
              <select value={currency} onChange={event => setCurrency(event.target.value)}>
                {ACCOUNT_CURRENCIES.map(code => <option key={code}>{code}</option>)}
              </select>
            </label>
            <Field label={s('start')} value={initial} onChange={setInitial}/>
            <Field label={s('sip.investment')} value={deposit} onChange={setDeposit}/>
            <label className="field"><span>{s('deposit.frequency')}</span>
              <select value={interval} onChange={event => setInterval(Number(event.target.value))}>
                <option value={1}>{s('f.12')}</option><option value={3}>{s('f.4')}</option>
                <option value={6}>{s('deposit.halfYear')}</option><option value={12}>{s('f.1')}</option>
              </select>
            </label>
            <Field label={s('ret')} value={rate} onChange={setRate}/>
            <Field label={s('years')} value={years} onChange={setYears}/>
            <Field label={s('deposit.months')} value={months} onChange={setMonths}/>
            <label className="field"><span>{s('forex.timing')}</span>
              <select value={beginning ? 'start' : 'end'} onChange={event => setBeginning(event.target.value === 'start')}>
                <option value="start">{s('forex.beginning')}</option><option value="end">{s('forex.end')}</option>
              </select>
            </label>
            <Field label={s('sip.step')} value={stepUp} onChange={setStepUp}/>
            <Field label={s('sip.inflation')} value={inflation} onChange={setInflation}/>
          </div>
          {!valid && <p className="error" role="status">{s('error.values')}</p>}
          {valid && !result && <p className="error" role="status">{s('forex.limit')}</p>}
        </Card>
        <Card title={s('results')}>
          {result ? (
            <div role="status" aria-live="polite">
              <p className="calc-result">{s('maturity')} <strong data-testid="gr-main">{money(result.balance)}</strong></p>
              <dl className="result-list">
                <div><dt>{s('paidIn')}</dt><dd data-testid="sip-paid">{money(result.contributed)}</dd></div>
                <div><dt>{s('pl')}</dt><dd>{money(result.balance - result.contributed)}</dd></div>
                <div><dt>{s('sip.real')}</dt><dd data-testid="sip-real">{money(real)}</dd></div>
              </dl>
              <p className="muted note">{s('sip.assumptions')}</p>
              <p className="muted note">{s('note')}</p>
            </div>
          ) : <p className="muted">{s('prompt')}</p>}
        </Card>
      </div>
      {result && <GrowthSchedule rows={rows} currency={currency} filename="sip-projection.csv"
        periodLabel={s('deposit.month')} gainLabel={s('pl')}/>}
    </>
  );
}
