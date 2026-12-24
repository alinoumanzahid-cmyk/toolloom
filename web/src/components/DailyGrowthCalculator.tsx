'use client';

import { useState } from 'react';
import { compoundDays, growthProjection } from '@/lib/finance/growth';
import { formatAccountMoney, ACCOUNT_CURRENCIES } from '@/lib/finance/money';
import { useScreen } from '@/i18n/Screen';
import { Card, Field, num, numOrZero } from './CalcParts';
import { GrowthSchedule } from './GrowthSchedule';

export function DailyGrowthCalculator() {
  const { s, locale } = useScreen();
  const [currency, setCurrency] = useState('USD');
  const [start, setStart] = useState('10000');
  const [rate, setRate] = useState('5');
  const [dailyRate, setDailyRate] = useState(false);
  const [days, setDays] = useState('365');
  const [weekdays, setWeekdays] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [reinvest, setReinvest] = useState('100');
  const [deposit, setDeposit] = useState('0');
  const [interval, setInterval] = useState('1');
  const [beginning, setBeginning] = useState(false);

  const principal = num(start), annualOrDailyRate = num(rate), length = num(days);
  const reinvestPct = num(reinvest), contribution = numOrZero(deposit), every = num(interval);
  const valid = principal !== null && principal >= 0 && principal <= 1e12 &&
    annualOrDailyRate !== null && annualOrDailyRate >= -100 && annualOrDailyRate <= 100 &&
    length !== null && Number.isInteger(length) && length >= 1 && length <= 36500 &&
    reinvestPct !== null && reinvestPct >= 0 && reinvestPct <= 100 &&
    contribution !== null && contribution >= 0 && contribution <= 1e12 &&
    every !== null && Number.isInteger(every) && every >= 1 && every <= 36500 &&
    (!weekdays || (startDate !== '' && Number.isFinite(new Date(startDate + 'T00:00:00Z').getTime())));
  const eligible = valid ? compoundDays(length, startDate, weekdays) : [];
  const ratePerDay = annualOrDailyRate === null ? 0 : dailyRate ? annualOrDailyRate : annualOrDailyRate / (weekdays ? 260 : 365);
  const projection = valid && eligible.length
    ? growthProjection(principal, ratePerDay, eligible.length, contribution, every, beginning, reinvestPct)
      .map((row, index) => ({ ...row, period: eligible[index] }))
    : [];
  const last = projection.at(-1);
  const result = valid && !eligible.length
    ? { balance: principal, contributed: principal, paidOut: 0 }
    : last && Number.isFinite(last.balance) && Number.isFinite(last.paidOut) &&
      Math.max(last.balance, last.contributed, last.paidOut) <= 1e15 ? last : null;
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
              <select value={dailyRate ? 'daily' : 'annual'} onChange={event => setDailyRate(event.target.value === 'daily')}>
                <option value="annual">{s('deposit.apr')}</option>
                <option value="daily">{s('daily.rate')}</option>
              </select>
            </label>
            <Field label={dailyRate ? s('daily.rate') : s('deposit.apr')} value={rate} onChange={setRate} />
            <Field label={s('days')} value={days} onChange={setDays} />
            <label className="field"><span>{s('daily.calendar')}</span>
              <select value={weekdays ? 'weekdays' : 'all'} onChange={event => setWeekdays(event.target.value === 'weekdays')}>
                <option value="all">{s('daily.all')}</option>
                <option value="weekdays">{s('daily.weekdays')}</option>
              </select>
            </label>
            {weekdays && <Field label={s('daily.startDate')} type="date" value={startDate} onChange={setStartDate} />}
            <Field label={s('daily.reinvest')} value={reinvest} onChange={setReinvest} />
            <Field label={s('forex.contribution')} value={deposit} onChange={setDeposit} />
            <Field label={s('daily.interval')} value={interval} onChange={setInterval} />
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
                <div><dt>{s('interest')}</dt><dd>{money(result.balance + result.paidOut - result.contributed)}</dd></div>
                <div><dt>{s('daily.paidOut')}</dt><dd data-testid="daily-paid-out">{money(result.paidOut)}</dd></div>
                <div><dt>{s('daily.activeDays')}</dt><dd data-testid="daily-active-days">{eligible.length}</dd></div>
                <div><dt>{s('perDay')}</dt><dd>{money(projection[0]?.gain ?? 0)}</dd></div>
              </dl>
              <p className="muted note">{s('daily.assumptions')}</p>
              <p className="muted note">{s('note')}</p>
            </div>
          ) : <p className="muted">{s('prompt')}</p>}
        </Card>
      </div>
      {result && projection.length > 0 && <GrowthSchedule rows={projection} currency={currency} filename="daily-compound-projection.csv"
        periodLabel={s('daily.day')} gainLabel={s('interest')} showPayouts />}
    </>
  );
}
