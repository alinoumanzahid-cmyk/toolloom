'use client';

import { useState } from 'react';
import { formatMoney } from '@/lib/finance/money';
import * as f from '@/lib/finance/savings';
import { useScreen } from '@/i18n/Screen';
import { Card, Field, num } from './CalcParts';

export type SavingsVariant = 'savings' | 'goal' | 'withdrawal' | 'howlong' | 'fv' | 'invest';
type Out = { label: string; main: string; rows: [string, string, string?][] } | null;

const START: Record<SavingsVariant, Record<string, string>> = {
  savings: { start: '5000', monthly: '200', rate: '4', years: '10' },
  goal: { goal: '20000', start: '2000', rate: '4', years: '5' },
  withdrawal: { balance: '100000', withdraw: '1000', rate: '4' },
  howlong: { goal: '10000', start: '1000', monthly: '300', rate: '4' },
  fv: { start: '10000', deposit: '100', rate: '5', years: '10' },
  invest: { start: '10000', monthly: '500', rate: '7', years: '20', inflation: '3' },
};

export function SavingsTools({ variant }: { variant: SavingsVariant }) {
  const { s } = useScreen();
  const [v, setV] = useState(START[variant]);
  const [perYear, setPerYear] = useState(12);
  // s('start') s('monthly') s('rate') s('years') s('goal') s('balance') s('withdraw') s('deposit') s('inflation')
  const keys = Object.keys(START[variant]);
  const n: Record<string, number> = {};
  let ok = true;
  for (const k of keys) {
    const x = num(v[k]);
    if (x === null || x < 0 || x > 1e12) ok = false;
    else n[k] = x;
  }
  const inRange = (k: string, lo: number, hi: number) => !(k in n) || (n[k] >= lo && n[k] <= hi);
  ok &&= inRange('rate', 0, 100) && inRange('years', 1, 100) && inRange('inflation', 0, 100);
  const error = !ok && keys.every((k) => v[k].trim() !== '') ? s('error.values') : '';

  const money = formatMoney;
  const duration = (m: number) => s('duration', { years: Math.floor(m / 12), months: m % 12 });
  const growth = (label: string, value: number, paid: number): Out => ({
    label, main: money(value), rows: [[s('paidIn'), money(paid), 'sv-a'], [s('interest'), money(value - paid), 'sv-b']],
  });

  let out: Out = null;
  if (ok && variant === 'savings') {
    out = growth(s('finalBalance'), f.futureValue(n.start, n.monthly, n.rate, n.years), n.start + n.monthly * Math.round(n.years * 12));
  } else if (ok && variant === 'fv') {
    out = growth(s('fv'), f.futureValue(n.start, n.deposit, n.rate, n.years, perYear), n.start + n.deposit * Math.round(n.years * perYear));
  } else if (ok && variant === 'invest') {
    const value = f.futureValue(n.start, n.monthly, n.rate, n.years);
    out = growth(s('finalValue'), value, n.start + n.monthly * Math.round(n.years * 12));
    out!.rows.push([s('today'), money(f.todaysMoney(value, n.inflation, n.years)), 'sv-c']);
  } else if (ok && variant === 'goal') {
    const need = f.goalDeposit(n.goal, n.start, n.rate, n.years);
    const paid = n.start + need * Math.round(n.years * 12);
    out = { label: s('saveMonthly'), main: money(need), rows: [[s('paidIn'), money(paid), 'sv-a'], [s('interest'), money(f.futureValue(n.start, need, n.rate, n.years) - paid), 'sv-b']] };
  } else if (ok && variant === 'howlong') {
    const m = f.monthsToGoal(n.goal, n.start, n.monthly, n.rate);
    out = { label: s('time'), main: m === null ? s('over100') : duration(m), rows: m === null ? [] : [[s('paidIn'), money(n.start + n.monthly * m), 'sv-a']] };
  } else if (ok && variant === 'withdrawal') {
    const r = f.withdrawal(n.balance, n.withdraw, n.rate);
    out = { label: s('lasts'), main: r.months === null ? s('forever') : duration(r.months), rows: r.total === null ? [] : [[s('totalOut'), money(r.total), 'sv-a']] };
  }

  return (
    <div className="calc-grid">
      <Card title={s('details')}>
        <div className="controls">
          {keys.map((k) => <Field key={k} label={s(k)} value={v[k]} onChange={(x) => setV({ ...v, [k]: x })} />)}
          {variant === 'fv' && (
            <label className="field"><span>{s('freq')}</span>
              <select value={perYear} onChange={(e) => setPerYear(Number(e.target.value))}>
                <option value={365}>{s('f.365')}</option>
                <option value={12}>{s('f.12')}</option>
                <option value={4}>{s('f.4')}</option>
                <option value={1}>{s('f.1')}</option>
              </select>
            </label>
          )}
        </div>
        {error && <p className="error" role="status">{error}</p>}
      </Card>
      <Card title={s('results')}>
        {out ? (
          <div role="status" aria-live="polite">
            <p className="calc-result">{out.label} <strong data-testid="sv-main">{out.main}</strong></p>
            <dl className="result-list">{out.rows.map(([label, value, id]) => <div key={label}><dt>{label}</dt><dd data-testid={id}>{value}</dd></div>)}</dl>
            <p className="muted note">{s('note')}</p>
          </div>
        ) : <p className="muted">{s('prompt')}</p>}
      </Card>
    </div>
  );
}
