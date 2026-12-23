'use client';

import { useState } from 'react';
import { ACCOUNT_CURRENCIES, formatAccountMoney } from '@/lib/finance/money';
import { growthProjection, type GrowthPeriod } from '@/lib/finance/growth';
import * as f from '@/lib/finance/savings';
import { useScreen } from '@/i18n/Screen';
import { Card, Field, num } from './CalcParts';
import { GrowthSchedule } from './GrowthSchedule';

export type SavingsVariant = 'savings' | 'goal' | 'withdrawal' | 'howlong' | 'fv' | 'invest';
type Result = { label: string; main: string; rows: [string, string, string?][]; schedule?: GrowthPeriod[] };

const START: Record<SavingsVariant, Record<string, string>> = {
  savings: { start: '5000', monthly: '200', rate: '4', years: '10', extraMonths: '0' },
  goal: { goal: '20000', start: '2000', rate: '4', years: '5', extraMonths: '0' },
  withdrawal: { balance: '100000', withdraw: '1000', rate: '4' },
  howlong: { goal: '10000', start: '1000', monthly: '300', rate: '4' },
  fv: { start: '10000', deposit: '100', rate: '5', years: '10', extraMonths: '0' },
  invest: { start: '10000', monthly: '500', rate: '7', years: '20', extraMonths: '0', inflation: '3' },
};

export function SavingsTools({ variant }: { variant: SavingsVariant }) {
  const { s, locale } = useScreen();
  const [v, setV] = useState(START[variant]);
  const [currency, setCurrency] = useState('USD');
  const [perYear, setPerYear] = useState(12);
  const [fromApy, setFromApy] = useState(false);
  const [beginning, setBeginning] = useState(false);
  // s('start') s('monthly') s('rate') s('years') s('goal') s('balance') s('withdraw') s('deposit') s('inflation') s('extraMonths')
  const keys = Object.keys(START[variant]);
  const n: Record<string, number> = {};
  let ok = true;
  for (const key of keys) {
    const value = num(v[key]);
    const min = key === 'rate' ? -99.99 : 0;
    if (value === null || value < min || value > 1e12) ok = false;
    else n[key] = value;
  }
  const inRange = (key: string, low: number, high: number) => !(key in n) || n[key] >= low && n[key] <= high;
  const termYears = (n.years ?? 0) + (n.extraMonths ?? 0) / 12;
  ok &&= inRange('rate', -99.99, 100) && inRange('years', 0, 100) && inRange('extraMonths', 0, 11) &&
    (!( 'extraMonths' in n) || Number.isInteger(n.extraMonths)) &&
    (!('years' in n) || termYears > 0 && termYears <= 100) && inRange('inflation', 0, 100);
  const frequency = variant === 'fv' ? perYear : 12;
  const periods = Math.round(termYears * frequency);
  if ('years' in n && periods < 1) ok = false;
  const periodRate = fromApy ? Math.expm1(Math.log1p(n.rate / 100) / frequency) * 100 : n.rate / frequency;
  const money = (value: number) => formatAccountMoney(value, locale, currency);
  const duration = (months: number) => s('duration', { years: Math.floor(months / 12), months: months % 12 });

  function growth(label: string, schedule: GrowthPeriod[]): Result | null {
    const last = schedule.at(-1);
    if (!last || !Number.isFinite(last.balance) || Math.max(last.balance, last.contributed) > 1e15) return null;
    return { label, main: money(last.balance), rows: [[s('paidIn'), money(last.contributed), 'sv-a'], [s('interest'), money(last.balance - last.contributed), 'sv-b']], schedule };
  }

  let out: Result | null = null;
  if (ok && (variant === 'savings' || variant === 'fv' || variant === 'invest')) {
    const schedule = growthProjection(n.start, periodRate, periods, variant === 'fv' ? n.deposit : n.monthly, 1, beginning);
    out = growth(variant === 'fv' ? s('fv') : variant === 'invest' ? s('finalValue') : s('finalBalance'), schedule);
    if (out && variant === 'invest') out.rows.push([s('today'), money(f.todaysMoney(schedule.at(-1)!.balance, n.inflation, periods / frequency)), 'sv-c']);
  } else if (ok && variant === 'goal') {
    const need = f.requiredDeposit(n.goal, n.start, periodRate, periods, beginning);
    const schedule = growthProjection(n.start, periodRate, periods, need, 1, beginning);
    const result = growth(s('finalBalance'), schedule);
    if (result && Number.isFinite(need)) out = { ...result, label: s('saveMonthly'), main: money(need), rows: [...result.rows, [s('finalBalance'), result.main, 'sv-c']] };
  } else if (ok && variant === 'howlong') {
    const projection = growthProjection(n.start, periodRate, 1200, n.monthly, 1, beginning);
    if (n.start >= n.goal) out = { label: s('time'), main: duration(0), rows: [[s('paidIn'), money(n.start), 'sv-a']] };
    else {
      const at = projection.findIndex(row => row.balance >= n.goal);
      if (at < 0) out = { label: s('time'), main: s('over100'), rows: [] };
      else {
        const schedule = projection.slice(0, at + 1);
        const result = growth(s('finalBalance'), schedule);
        if (result) out = { ...result, label: s('time'), main: duration(at + 1), rows: [...result.rows, [s('finalBalance'), result.main, 'sv-c']] };
      }
    }
  } else if (ok && variant === 'withdrawal') {
    const plan = f.withdrawalPlan(n.balance, n.withdraw, periodRate, beginning);
    const last = plan.rows.at(-1);
    const schedule = last && Number.isFinite(last.balance) && last.balance <= 1e15 ? plan.rows : [];
    const rows: Result['rows'] = plan.status === 'depleted' ? [[s('totalOut'), money(last?.paidOut ?? 0), 'sv-a']] : [];
    out = {
      label: s('lasts'), main: plan.status === 'depleted' ? duration(plan.months!) : plan.status === 'indefinite' ? s('forever') : s('over100'),
      rows, schedule,
    };
  }

  const error = !ok && keys.every(key => v[key].trim() !== '') ? s('error.values') : ok && !out ? s('forex.limit') : '';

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
            <label className="field"><span>{s('forex.rateBasis')}</span>
              <select value={fromApy ? 'apy' : 'apr'} onChange={event => setFromApy(event.target.value === 'apy')}>
                <option value="apr">{s('deposit.apr')}</option><option value="apy">{s('apy')}</option>
              </select>
            </label>
            {keys.map(key => <Field key={key} label={key === 'rate' && fromApy ? s('apy') : s(key)} value={v[key]} onChange={value => setV({...v, [key]: value})}/>)}
            {variant === 'fv' && <label className="field"><span>{s('freq')}</span>
              <select value={perYear} onChange={event => setPerYear(Number(event.target.value))}>
                <option value={365}>{s('f.365')}</option><option value={12}>{s('f.12')}</option>
                <option value={4}>{s('f.4')}</option><option value={1}>{s('f.1')}</option>
              </select>
            </label>}
            <label className="field"><span>{variant === 'withdrawal' ? s('withdrawTiming') : s('forex.timing')}</span>
              <select value={beginning ? 'start' : 'end'} onChange={event => setBeginning(event.target.value === 'start')}>
                <option value="end">{s('forex.end')}</option><option value="start">{s('forex.beginning')}</option>
              </select>
            </label>
          </div>
          {error && <p role="status" className="error">{error}</p>}
        </Card>
        <Card title={s('results')}>
          {out ? (
            <div role="status" aria-live="polite">
              <p className="calc-result">{out.label} <strong data-testid="sv-main">{out.main}</strong></p>
              <dl className="result-list">{out.rows.map(([label, value, id]) => <div key={label}><dt>{label}</dt><dd data-testid={id}>{value}</dd></div>)}</dl>
              <p className="muted note">{s('assumptions')}</p>
              <p className="muted note">{s('note')}</p>
            </div>
          ) : <p className="muted">{s('prompt')}</p>}
        </Card>
      </div>
      {out?.schedule?.length ? <GrowthSchedule rows={out.schedule} currency={currency} filename={variant + '-projection.csv'}
        periodLabel={variant === 'fv' ? s('period') : s('deposit.month')} gainLabel={s('interest')} showPayouts={variant === 'withdrawal'} withdrawalOnly={variant === 'withdrawal'}/> : null}
    </>
  );
}
