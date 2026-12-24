'use client';

import { useState } from 'react';
import { growthProjection } from '@/lib/finance/growth';
import { useScreen } from '@/i18n/Screen';
import { formatAccountMoney, ACCOUNT_CURRENCIES } from '@/lib/finance/money';
import { Card, Field, num, numOrZero } from './CalcParts';
import { GrowthSchedule } from './GrowthSchedule';

const FREQUENCIES = [365, 252, 52, 12, 4, 1];

export function ForexCalculator() {
  const { s, locale } = useScreen();
  const [currency, setCurrency] = useState('USD');
  const [start, setStart] = useState('1000');
  const [rate, setRate] = useState('5');
  const [annual, setAnnual] = useState(false);
  const [frequency, setFrequency] = useState(12);
  const [periods, setPeriods] = useState('12');
  const [deposit, setDeposit] = useState('0');
  const [interval, setInterval] = useState('1');
  const [beginning, setBeginning] = useState(false);

  const frequencyLabels: Record<number, string> = {
    365: s('f.365'), 252: s('forex.tradingDays'), 52: s('forex.weekly'),
    12: s('f.12'), 4: s('f.4'), 1: s('f.1'),
  };
  const principal = num(start), gain = num(rate), count = num(periods);
  const contribution = numOrZero(deposit), every = num(interval);
  const valid = principal !== null && principal >= 0 && principal <= 1e12 &&
    gain !== null && gain >= -100 && gain <= 100 &&
    count !== null && Number.isInteger(count) && count >= 1 && count <= 36500 &&
    contribution !== null && contribution >= 0 && contribution <= 1e12 &&
    every !== null && Number.isInteger(every) && every >= 1 && every <= 36500;
  const periodReturn = gain === null ? 0 : annual ? Math.expm1(Math.log1p(gain / 100) / frequency) * 100 : gain;
  const projection = valid ? growthProjection(principal, periodReturn, count, contribution, every, beginning) : [];
  const last = projection.at(-1);
  const result = last && Number.isFinite(last.balance) && Number.isFinite(last.contributed) &&
    last.balance <= 1e15 ? last : null;
  const money = (value: number) => formatAccountMoney(value, locale, currency);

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
            <Field label={s('start')} value={start} onChange={setStart} />
            <label className="field"><span>{s('forex.rateBasis')}</span>
              <select value={annual ? 'annual' : 'period'} onChange={event => setAnnual(event.target.value === 'annual')}>
                <option value="period">{s('gain')}</option>
                <option value="annual">{s('forex.annualReturn')}</option>
              </select>
            </label>
            <Field label={annual ? s('forex.annualReturn') : s('gain')} value={rate} onChange={setRate} />
            <label className="field"><span>{s('forex.frequency')}</span>
              <select value={frequency} onChange={event => setFrequency(Number(event.target.value))}>
                {FREQUENCIES.map(value => <option key={value} value={value}>{frequencyLabels[value]}</option>)}
              </select>
            </label>
            <Field label={s('periods')} value={periods} onChange={setPeriods} />
            <Field label={s('forex.contribution')} value={deposit} onChange={setDeposit} />
            <Field label={s('forex.interval')} value={interval} onChange={setInterval} />
            <label className="field"><span>{s('forex.timing')}</span>
              <select value={beginning ? 'start' : 'end'} onChange={event => setBeginning(event.target.value === 'start')}>
                <option value="end">{s('forex.end')}</option>
                <option value="start">{s('forex.beginning')}</option>
              </select>
            </label>
          </div>
          {!valid && <p className="error" role="status">{s('error.values')}</p>}
          {valid && !result && <p className="error" role="status">{s('forex.limit')}</p>}
        </Card>
        <Card title={s('results')}>
          {result ? (
            <div role="status" aria-live="polite">
              <p className="calc-result">{s('finalBalance')} <strong data-testid="gr-main">{money(result.balance)}</strong></p>
              <dl className="result-list">
                <div><dt>{s('paidIn')}</dt><dd>{money(result.contributed)}</dd></div>
                <div><dt>{s('pl')}</dt><dd data-testid="gr-a">{money(result.balance - result.contributed)}</dd></div>
                <div><dt>{s('gain')}</dt><dd>{periodReturn.toLocaleString(locale, {maximumFractionDigits: 6})}%</dd></div>
              </dl>
              <p className="muted note">{s('forex.explanation')}</p>
              <p className="muted note">{s('risk')}</p>
              <p className="muted note">{s('note')}</p>
            </div>
          ) : <p className="muted">{s('prompt')}</p>}
        </Card>
      </div>
      {result && <GrowthSchedule rows={projection} currency={currency} filename="forex-projection.csv"
        periodLabel={s('period')} gainLabel={s('pl')} />}
    </>
  );
}
