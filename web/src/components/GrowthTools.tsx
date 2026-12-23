'use client';

import { useState } from 'react';
import { formatMoney } from '@/lib/finance/money';
import * as f from '@/lib/finance/growth';
import { useScreen } from '@/i18n/Screen';
import { Card, Field, num } from './CalcParts';

export type GrowthVariant = 'daily' | 'apy' | 'mma' | 'sip' | 'stock' | 'forex';
type Out = { label: string; main: string; rows: [string, string, string?][]; table?: number[] } | null;

const START: Record<GrowthVariant, Record<string, string>> = {
  daily: { start: '10000', rate: '5', days: '365' },
  apy: { rate: '5', amount: '10000' },
  mma: { start: '10000', monthly: '200', mmaApy: '4', years: '5' },
  sip: { sip: '5000', ret: '12', years: '10' },
  stock: {},
  forex: { start: '1000', gain: '5', periods: '12' },
};
type Lot = { shares: string; price: string };

export function GrowthTools({ variant }: { variant: GrowthVariant }) {
  const { s } = useScreen();
  const [v, setV] = useState(START[variant]);
  const [perYear, setPerYear] = useState(12);
  const [current, setCurrent] = useState('');
  const [lots, setLots] = useState<Lot[]>([{ shares: '100', price: '50' }, { shares: '50', price: '40' }]);
  // s('start') s('rate') s('days') s('amount') s('monthly') s('mmaApy') s('years') s('sip') s('ret') s('gain') s('periods') s('maturity') s('finalBalance')
  const keys = Object.keys(START[variant]);
  const n: Record<string, number> = {};
  let ok = true;
  for (const k of keys) {
    const x = num(v[k]);
    if (x === null || x < 0 || x > 1e12) ok = false;
    else n[k] = x;
  }
  const inRange = (k: string, lo: number, hi: number) => !(k in n) || (n[k] >= lo && n[k] <= hi);
  ok &&= inRange('rate', 0, 100) && inRange('mmaApy', 0, 100) && inRange('ret', 0, 100) && inRange('gain', 0, 100) && inRange('years', 1, 100) && inRange('days', 1, 36500) && inRange('periods', 1, 600);
  let error = !ok && keys.every((k) => v[k].trim() !== '') ? s('error.values') : '';
  const money = formatMoney;
  const pct = (x: number) => `${x.toFixed(2)}%`;

  let out: Out = null;
  if (ok && variant === 'daily') {
    const total = f.dailyCompound(n.start, n.rate, Math.round(n.days));
    out = { label: s('finalBalance'), main: money(total), rows: [[s('interest'), money(total - n.start), 'gr-a'], [s('perDay'), money((n.start * n.rate) / 100 / 365), 'gr-b']] };
  } else if (ok && variant === 'apy') {
    const y = f.apy(n.rate, perYear);
    out = { label: s('apy'), main: pct(y), rows: [[s('yearInterest'), money((n.amount * y) / 100), 'gr-a']] };
  } else if (ok && (variant === 'mma' || variant === 'sip')) {
    const months = Math.round(n.years * 12);
    const value = variant === 'mma' ? f.mmaBalance(n.start, n.monthly, n.mmaApy, n.years) : f.sipValue(n.sip, n.ret, n.years);
    const paid = variant === 'mma' ? n.start + n.monthly * months : n.sip * months;
    out = { label: s(variant === 'mma' ? 'finalBalance' : 'maturity'), main: money(value), rows: [[s('paidIn'), money(paid), 'gr-a'], [s('interest'), money(value - paid), 'gr-b']] };
  } else if (variant === 'stock') {
    const list = lots.map((l) => ({ shares: num(l.shares), price: num(l.price) }));
    const valid = list.every((l): l is { shares: number; price: number } => l.shares !== null && l.price !== null && l.shares > 0 && l.price >= 0 && l.shares <= 1e9 && l.price <= 1e9);
    const r = valid ? f.stockAverage(list as { shares: number; price: number }[]) : null;
    const now = current.trim() === '' ? null : num(current);
    if (!valid && lots.every((l) => l.shares.trim() !== '' && l.price.trim() !== '')) error = s('error.values');
    if (r) {
      out = { label: s('avg'), main: money(r.average), rows: [[s('totalShares'), r.shares.toLocaleString('en-US'), 'gr-a'], [s('totalCost'), money(r.cost), 'gr-b']] };
      if (now !== null && now >= 0) out.rows.push([s('value'), money(now * r.shares)], [s('pl'), money(now * r.shares - r.cost), 'gr-c']);
    }
  } else if (ok && variant === 'forex') {
    const table = f.compounding(n.start, n.gain, Math.round(n.periods));
    const last = table[table.length - 1];
    out = { label: s('finalBalance'), main: money(last), rows: [[s('profit'), money(last - n.start), 'gr-a']], table };
  }

  const setLot = (i: number, k: keyof Lot, x: string) => setLots(lots.map((l, j) => (j === i ? { ...l, [k]: x } : l)));

  return (
    <div>
      <div className="calc-grid">
        <Card title={s('details')}>
          {variant === 'stock' ? (
            <>
              {lots.map((l, i) => (
                <fieldset className="checks stack-form" key={i}>
                  <legend>{s('buy', { n: i + 1 })}</legend>
                  <div className="controls">
                    <Field label={s('shares')} value={l.shares} onChange={(x) => setLot(i, 'shares', x)} />
                    <Field label={s('price')} value={l.price} onChange={(x) => setLot(i, 'price', x)} />
                  </div>
                  {lots.length > 1 && <button type="button" className="btn btn-quiet" onClick={() => setLots(lots.filter((_, j) => j !== i))}>{s('common.remove')}</button>}
                </fieldset>
              ))}
              <div className="actions">{lots.length < 20 && <button type="button" className="btn" onClick={() => setLots([...lots, { shares: '', price: '' }])}>{s('add')}</button>}</div>
              <div className="controls"><Field label={s('current')} value={current} onChange={setCurrent} /></div>
            </>
          ) : (
            <div className="controls">
              {keys.map((k) => <Field key={k} label={s(k)} value={v[k]} onChange={(x) => setV({ ...v, [k]: x })} />)}
              {variant === 'apy' && (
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
          )}
          {error && <p className="error" role="status">{error}</p>}
        </Card>
        <Card title={s('results')}>
          {out ? (
            <div role="status" aria-live="polite">
              <p className="calc-result">{out.label} <strong data-testid="gr-main">{out.main}</strong></p>
              <dl className="result-list">{out.rows.map(([label, value, id]) => <div key={label}><dt>{label}</dt><dd data-testid={id}>{value}</dd></div>)}</dl>
              {variant === 'forex' && <p className="muted note">{s('risk')}</p>}
              <p className="muted note">{s('note')}</p>
            </div>
          ) : <p className="muted">{s('prompt')}</p>}
        </Card>
      </div>
      {out?.table && (
        <div className="table-wrap">
          <table>
            <thead><tr><th scope="col">{s('period')}</th><th scope="col">{s('bal')}</th></tr></thead>
            <tbody>{out.table.map((b, i) => <tr key={i}><th scope="row">{i + 1}</th><td>{money(b)}</td></tr>)}</tbody>
          </table>
        </div>
      )}
    </div>
  );
}
