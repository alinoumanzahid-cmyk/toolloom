'use client';

import { useState } from 'react';
import { apy, aprFromApy, depositProjection } from '@/lib/finance/growth';
import { useScreen } from '@/i18n/Screen';
import { formatAccountMoney, ACCOUNT_CURRENCIES } from '@/lib/finance/money';
import { Card, Field, num, numOrZero } from './CalcParts';
import { GrowthSchedule } from './GrowthSchedule';

const FREQUENCIES = [365, 52, 12, 4, 2, 1];

export function DepositGrowthCalculator({ variant }: { variant: 'apy' | 'mma' }) {
  const { s, locale } = useScreen();
  const [currency, setCurrency] = useState('USD');
  const [fromApy, setFromApy] = useState(variant === 'mma');
  const [rate, setRate] = useState(variant === 'mma' ? '4' : '5');
  const [amount, setAmount] = useState('10000');
  const [frequency, setFrequency] = useState(12);
  const [years, setYears] = useState(variant === 'mma' ? '5' : '1');
  const [months, setMonths] = useState('0');
  const [deposit, setDeposit] = useState(variant === 'mma' ? '200' : '0');
  const [depositInterval, setDepositInterval] = useState(1);
  const [beginning, setBeginning] = useState(false);
  const frequencyLabels: Record<number, string> = {
    365: s('f.365'), 52: s('forex.weekly'), 12: s('f.12'), 4: s('f.4'), 2: s('deposit.halfYear'), 1: s('f.1'),
  };
  const amountNumber = num(amount), rateNumber = num(rate), yearNumber = num(years);
  const monthNumber = numOrZero(months), depositNumber = numOrZero(deposit);
  const length = (yearNumber ?? 0) * 12 + (monthNumber ?? 0);
  const valid = amountNumber !== null && amountNumber >= 0 && amountNumber <= 1e12 &&
    rateNumber !== null && rateNumber >= 0 && rateNumber <= 100 &&
    yearNumber !== null && Number.isInteger(yearNumber) && yearNumber >= 0 &&
    monthNumber !== null && Number.isInteger(monthNumber) && monthNumber >= 0 && monthNumber <= 11 &&
    length >= 1 && length <= 1200 && depositNumber !== null && depositNumber >= 0 && depositNumber <= 1e12;
  const annualYield = rateNumber === null ? 0 : fromApy ? rateNumber : apy(rateNumber, frequency);
  const nominalRate = rateNumber === null ? 0 : fromApy ? aprFromApy(rateNumber, frequency) : rateNumber;
  const projection = valid ? depositProjection(amountNumber, annualYield, length, depositNumber, depositInterval, beginning) : [];
  const last = projection.at(-1);
  const result = last && Number.isFinite(last.balance) && last.balance <= 1e15 ? last : null;
  const money = (value: number) => formatAccountMoney(value, locale, currency);
  const percent = (value: number) => value.toLocaleString(locale, {minimumFractionDigits: 2, maximumFractionDigits: 2}) + '%';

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
            <Field label={s('start')} value={amount} onChange={setAmount} />
            <label className="field"><span>{s('forex.rateBasis')}</span>
              <select value={fromApy ? 'apy' : 'apr'} onChange={event => setFromApy(event.target.value === 'apy')}>
                <option value="apr">{s('deposit.apr')}</option>
                <option value="apy">{s('mmaApy')}</option>
              </select>
            </label>
            <Field label={fromApy ? s('mmaApy') : s('deposit.apr')} value={rate} onChange={setRate} />
            <label className="field"><span>{s('forex.frequency')}</span>
              <select value={frequency} onChange={event => setFrequency(Number(event.target.value))}>
                {FREQUENCIES.map(value => <option key={value} value={value}>{frequencyLabels[value]}</option>)}
              </select>
            </label>
            <Field label={s('years')} value={years} onChange={setYears} />
            <Field label={s('deposit.months')} value={months} onChange={setMonths} />
            <Field label={s('forex.contribution')} value={deposit} onChange={setDeposit} />
            <label className="field"><span>{s('deposit.frequency')}</span>
              <select value={depositInterval} onChange={event => setDepositInterval(Number(event.target.value))}>
                <option value={1}>{s('f.12')}</option><option value={3}>{s('f.4')}</option>
                <option value={6}>{s('deposit.halfYear')}</option><option value={12}>{s('f.1')}</option>
              </select>
            </label>
            <label className="field"><span>{s('forex.timing')}</span>
              <select value={beginning ? 'start' : 'end'} onChange={event => setBeginning(event.target.value === 'start')}>
                <option value="end">{s('forex.end')}</option><option value="start">{s('forex.beginning')}</option>
              </select>
            </label>
          </div>
          {!valid && <p className="error" role="status">{s('error.values')}</p>}
          {valid && !result && <p className="error" role="status">{s('forex.limit')}</p>}
        </Card>
        <Card title={s('results')}>
          {result ? (
            <div role="status" aria-live="polite">
              <p className="calc-result">{variant === 'apy' ? s('apy') : s('finalBalance')} <strong data-testid="gr-main">{variant === 'apy' ? percent(annualYield) : money(result.balance)}</strong></p>
              <dl className="result-list">
                <div><dt>{s('deposit.apr')}</dt><dd data-testid="deposit-apr">{percent(nominalRate)}</dd></div>
                {variant === 'apy' ?
                  <div><dt>{s('finalBalance')}</dt><dd data-testid="deposit-balance">{money(result.balance)}</dd></div> :
                  <div><dt>{s('apy')}</dt><dd>{percent(annualYield)}</dd></div>}
                <div><dt>{s('paidIn')}</dt><dd>{money(result.contributed)}</dd></div>
                <div><dt>{s('interest')}</dt><dd>{money(result.balance - result.contributed)}</dd></div>
              </dl>
              <p className="muted note">{s('deposit.assumptions')}</p>
              <p className="muted note">{s('note')}</p>
            </div>
          ) : <p className="muted">{s('prompt')}</p>}
        </Card>
      </div>
      {result && <GrowthSchedule rows={projection} currency={currency} filename={variant + '-projection.csv'}
        periodLabel={s('deposit.month')} gainLabel={s('interest')} />}
    </>
  );
}
