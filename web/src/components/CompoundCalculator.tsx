'use client';

import { useState } from 'react';
import { apy, monthsToDouble, savingsPlan } from '@/lib/finance/growth';
import { ACCOUNT_CURRENCIES, formatAccountMoney } from '@/lib/finance/money';
import { useScreen } from '@/i18n/Screen';
import { Card, Field, num, numOrZero } from './CalcParts';
import { SavingsBreakdown } from './SavingsBreakdown';

const FREQ = [365, 52, 12, 4, 2, 1];

export function CompoundCalculator() {
  const { s, locale } = useScreen();
  const freqLabel: Record<number, string> = { 365: s('f.365'), 52: s('forex.weekly'), 12: s('freq.12'), 4: s('freq.4'), 2: s('freq.2'), 1: s('freq.1') };
  const [currency, setCurrency] = useState('USD');
  const [principal, setPrincipal] = useState('1000');
  const [rate, setRate] = useState('5');
  const [years, setYears] = useState('10');
  const [months, setMonths] = useState('0');
  const [perYear, setPerYear] = useState(12);
  const [monthly, setMonthly] = useState('');
  const [fromApy, setFromApy] = useState(false);
  const [beginning, setBeginning] = useState(false);
  const [interval, setInterval] = useState(1);
  const [withdraw, setWithdraw] = useState('');
  const [withdrawEvery, setWithdrawEvery] = useState(1);
  const [increase, setIncrease] = useState('');
  const [inflation, setInflation] = useState('');
  const [range, setRange] = useState('');
  const p = num(principal), r = num(rate), y = num(years), extraMonths = num(months), m = monthly.trim() === '' ? 0 : num(monthly);
  const count = Math.round((y ?? 0) * 12) + (extraMonths ?? 0);
  const w = numOrZero(withdraw), up = numOrZero(increase), inf = numOrZero(inflation), spread = numOrZero(range);
  let error = '';
  if (p !== null && (p < 0 || p > 1e12)) error = s('error.principalNegative');
  else if (r !== null && (r < 0 || r > 100)) error = s('error.rateRange');
  else if (y !== null && (y < 0 || count <= 0 || count > 1200) || extraMonths !== null && (!Number.isInteger(extraMonths) || extraMonths < 0 || extraMonths > 11)) error = s('error.yearsRange');
  else if (m !== null && (m < 0 || m > 1e12)) error = s('error.monthlyNegative');
  else if (m === null) error = s('error.monthlyNaN');
  else if (w === null || w < 0 || w > 1e12 || up === null || up < 0 || up > 100 || inf === null || inf < 0 || inf > 100 || spread === null || spread < 0 || spread > 50) error = s('error.options');
  const annualYield = r === null ? 0 : fromApy ? r : apy(r, perYear);
  const plan = (yearly: number) => savingsPlan({ start: p!, apyPct: yearly, months: count, deposit: m!, depositEvery: interval, withdrawal: w!, withdrawalEvery: withdrawEvery, beginning, yearlyIncreasePct: up! });
  const ready = !error && p !== null && r !== null && y !== null && extraMonths !== null;
  const rows = ready ? plan(annualYield) : [];
  const last = rows.at(-1);
  const res = last && Number.isFinite(last.balance) && Math.max(last.balance, last.contributed) <= 1e15 ? last : null;
  if (last && !res) error = s('forex.limit');
  const money = (value: number) => formatAccountMoney(value, locale, currency);
  const percent = (value: number) => value.toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '%';
  const duration = (total: number) => s('duration', { years: Math.floor(total / 12), months: total % 12 });
  const double = monthsToDouble(annualYield);
  const interest = res ? res.balance + res.paidOut - res.contributed : 0;
  // The first month in which the money available no longer covers the withdrawal.
  const emptyAt = w ? rows.find((row) => (beginning ? row.period - 1 : row.period) % withdrawEvery === 0 && row.payout < w - 0.005)?.period : undefined;
  const compare = res && spread ? [Math.max(0, r! - spread), r! + spread] : [];
  return (
    <>
      <div className="calc-grid">
        <Card title={s('card.savings')}>
          <div className="controls">
            <label className="field"><span>{s('forex.currency')}</span>
              <select value={currency} onChange={event => setCurrency(event.target.value)}>
                {ACCOUNT_CURRENCIES.map(code => <option key={code}>{code}</option>)}
              </select>
            </label>
            <Field label={s('field.principal')} value={principal} onChange={setPrincipal}/>
            <label className="field"><span>{s('forex.rateBasis')}</span>
              <select value={fromApy ? 'apy' : 'apr'} onChange={event => setFromApy(event.target.value === 'apy')}>
                <option value="apr">{s('deposit.apr')}</option><option value="apy">{s('mmaApy')}</option>
              </select>
            </label>
            <Field label={fromApy ? s('mmaApy') : s('field.rate')} value={rate} onChange={setRate}/>
            <Field label={s('field.years')} value={years} onChange={setYears}/>
            <Field label={s('deposit.months')} value={months} onChange={setMonths}/>
            <Field label={interval === 1 ? s('field.monthly') : s('forex.contribution')} hint={s('field.monthlyHint')} value={monthly} onChange={setMonthly}/>
            <label className="field"><span>{s('deposit.frequency')}</span>
              <select value={interval} onChange={event => setInterval(Number(event.target.value))}>
                <option value={1}>{s('freq.12')}</option><option value={3}>{s('freq.4')}</option>
                <option value={6}>{s('freq.2')}</option><option value={12}>{s('freq.1')}</option>
              </select>
            </label>
            <label className="field"><span>{s('forex.timing')}</span>
              <select value={beginning ? 'start' : 'end'} onChange={event => setBeginning(event.target.value === 'start')}>
                <option value="end">{s('forex.end')}</option><option value="start">{s('forex.beginning')}</option>
              </select>
            </label>
            <label className="field"><span>{s('field.frequency')}</span>
              <select value={perYear} onChange={(e) => setPerYear(Number(e.target.value))}>
                {FREQ.map(n => <option key={n} value={n}>{freqLabel[n]}</option>)}
              </select>
            </label>
          </div>
          <details className="more-options">
            <summary>{s('more')}</summary>
            <div className="controls">
              <Field label={s('withdraw')} hint={s('field.monthlyHint')} value={withdraw} onChange={setWithdraw}/>
              <label className="field"><span>{s('withdrawFreq')}</span>
                <select value={withdrawEvery} onChange={event => setWithdrawEvery(Number(event.target.value))}>
                  <option value={1}>{s('freq.12')}</option><option value={3}>{s('freq.4')}</option>
                  <option value={6}>{s('freq.2')}</option><option value={12}>{s('freq.1')}</option>
                </select>
              </label>
              <Field label={s('increase')} hint={s('field.monthlyHint')} value={increase} onChange={setIncrease}/>
              <Field label={s('inflation')} hint={s('field.monthlyHint')} value={inflation} onChange={setInflation}/>
              <Field label={s('range')} hint={s('field.monthlyHint')} value={range} onChange={setRange}/>
            </div>
          </details>
          {error && <p role="status" className="error">{error}</p>}
        </Card>
        <Card title={s('card.balance')}>
          {res ? (
            <>
              <dl className="result-list" aria-live="polite" aria-atomic="true">
                <div><dt>{s('result.final')}</dt><dd data-testid="ci-final"><strong>{money(res.balance)}</strong></dd></div>
                <div><dt>{s('result.contributed')}</dt><dd data-testid="ci-contributed">{money(res.contributed)}</dd></div>
                {res.paidOut > 0 && <div><dt>{s('totalWithdrawn')}</dt><dd data-testid="ci-withdrawn">{money(res.paidOut)}</dd></div>}
                <div><dt>{s('result.interest')}</dt><dd data-testid="ci-interest">{money(interest)}</dd></div>
                {res.contributed > 0 && <div><dt>{s('totalReturn')}</dt><dd data-testid="ci-return">{percent(interest / res.contributed * 100)}</dd></div>}
                <div><dt>{s('apy')}</dt><dd>{percent(annualYield)}</dd></div>
                {double !== null && <div><dt>{s('doubles')}</dt><dd data-testid="ci-double">{duration(double)}</dd></div>}
                {inf! > 0 && <div><dt>{s('real')}</dt><dd data-testid="ci-real">{money(res.balance / (1 + inf! / 100) ** (count / 12))}</dd></div>}
                {compare.map((other, index) => <div key={index}><dt>{s('atRate', { rate: percent(other) })}</dt><dd data-testid={'ci-range-' + index}>{money(plan(fromApy ? other : apy(other, perYear)).at(-1)!.balance)}</dd></div>)}
              </dl>
              {emptyAt !== undefined && <p className="error" data-testid="ci-empty">{s('ranOut', { time: duration(emptyAt) })}</p>}
              <p className="muted note">{s('deposit.assumptions')}</p>
            </>
          ) : <p className="muted">{s('result.empty')}</p>}
        </Card>
      </div>
      {res && <SavingsBreakdown rows={rows} currency={currency}/>}
    </>
  );
}
