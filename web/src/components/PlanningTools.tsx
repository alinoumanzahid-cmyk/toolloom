'use client';

import { useState } from 'react';
import { ACCOUNT_CURRENCIES, formatAccountMoney, formatMoney } from '@/lib/finance/money';
import * as f from '@/lib/finance/planning';
import { useScreen } from '@/i18n/Screen';
import { Card, Field, num } from './CalcParts';

export type PlanningVariant = 'depreciation' | 'budget' | 'cashback' | 'annuity' | 'roth';
type Out = { label: string; main: string; rows: [string, string, string?][]; table?: ReturnType<typeof f.depreciation>; rothRows?: ReturnType<typeof f.rothIra>['rows'] } | null;

const START: Record<PlanningVariant, Record<string, string>> = {
  depreciation: { cost: '10000', salvage: '1000', life: '5' },
  budget: { income: '5000', housing: '1500', utilities: '250', food: '600', transport: '350', health: '150', debt: '300', fun: '400', other: '200', saving: '500' },
  cashback: { price: '30000', down: '3000', cashBack: '2000', normalRate: '7', lowRate: '1.9', months: '60', cashFee: '0', lowFee: '0' },
  annuity: { sum: '500000', rate: '5', years: '25', payout: '3000' },
  roth: { balance: '10000', yearly: '6000', rate: '7', years: '30', tax: '22' },
};

export function PlanningTools({ variant }: { variant: PlanningVariant }) {
  const { s, locale } = useScreen();
  const [currency, setCurrency] = useState('');
  const [atStart, setAtStart] = useState(false);
  const [v, setV] = useState(START[variant]);
  const [method, setMethod] = useState<f.Method>('straight');
  const [perYear, setPerYear] = useState('12');
  const [fixed, setFixed] = useState(false);
  // s('cost') s('salvage') s('life') s('income') s('housing') s('utilities') s('food') s('transport') s('health') s('debt') s('fun') s('other') s('saving') s('price') s('down') s('cashBack') s('normalRate') s('lowRate') s('cashFee') s('lowFee') s('months') s('sum') s('rate') s('years') s('payout') s('balance') s('yearly') s('tax') s('takeCash') s('takeLow') s('perMonth') s('perYearOut')
  const money = (value: number) => currency ? formatAccountMoney(value, locale, currency) : formatMoney(value);
  const pct = (x: number) => `${x.toFixed(1)}%`;
  const select = <T extends string>(label: string, value: T, set: (x: T) => void, options: [T, string][]) => (
    <label className="field"><span>{label}</span>
      <select value={value} onChange={(e) => set(e.target.value as T)}>{options.map(([id, text]) => <option key={id} value={id}>{text}</option>)}</select></label>
  );

  const hidden = variant === 'annuity' ? (fixed ? 'years' : 'payout') : null;
  const keys = Object.keys(START[variant]).filter((k) => k !== hidden);
  const n: Record<string, number> = {};
  let ok = true;
  for (const k of keys) {
    // An empty budget line means nothing is spent on it.
    const x = variant === 'budget' && v[k].trim() === '' ? 0 : num(v[k]);
    if (x === null || x < 0 || x > 1e12) ok = false;
    else n[k] = x;
  }
  const inRange = (k: string, lo: number, hi: number) => !(k in n) || (n[k] >= lo && n[k] <= hi);
  ok &&= inRange('life', 1, 100) && inRange('months', 1, 600) && inRange('rate', 0, 100) && inRange('normalRate', 0, 100) && inRange('lowRate', 0, 100) && inRange('years', 1, 100) && inRange('tax', 0, 100);

  let out: Out = null;
  let error = !ok && keys.every((k) => v[k].trim() !== '') ? s('error.values') : '';
  if (ok && variant === 'depreciation') {
    if (n.salvage > n.cost) error = s('error.salvage');
    else {
      const table = f.depreciation(n.cost, n.salvage, Math.round(n.life), method);
      out = { label: s('firstYear'), main: money(table[0].expense), rows: [[s('totalDep'), money(n.cost - n.salvage), 'pl-a']], table };
    }
  } else if (ok && variant === 'budget') {
    const r = f.budget(n.income, n);
    out = {
      label: r.left >= 0 ? s('left') : s('over'), main: money(Math.abs(r.left)),
      rows: [[s('needs'), pct(r.needsPct), 'pl-a'], [s('wants'), pct(r.wantsPct), 'pl-b'], [s('savings'), pct(r.savePct)], [s('spent'), money(r.spent)], [s('saving'), money(r.saving)], [s('planning.needsAmount'), money(r.needs)], [s('planning.wantsAmount'), money(r.wants)]],
    };
  } else if (ok && variant === 'cashback' && n.price > 0 && n.down + n.cashBack <= n.price + n.cashFee && n.down <= n.price + n.lowFee) {
    const r = f.cashBackOrLowRate(n.price, n.down, n.cashBack, n.normalRate, n.lowRate, Math.round(n.months), n.cashFee, n.lowFee);
    out = {
      label: s('better'), main: s(r.better === 'cash' ? 'takeCash' : 'takeLow'),
      rows: [[s('youSave'), money(r.saving), 'pl-a'], [s('payCash'), money(r.cash.monthly), 'pl-b'], [s('payLow'), money(r.low.monthly)], [s('totalCash'), money(r.cash.total)], [s('totalLow'), money(r.low.total)]],
    };
  } else if (ok && variant === 'annuity') {
    const per = Number(perYear);
    if (!fixed) {
      const p = f.annuityPayment(n.sum, n.rate, per, n.years);
      const total = p * Math.round(n.years * per);
      out = { label: s(perYear === '12' ? 'perMonth' : 'perYearOut'), main: money(p), rows: [[s('totalOut'), money(total), 'pl-a'], [s('growth'), money(total - n.sum), 'pl-b']] };
    } else if (n.payout > 0) {
      const periods = f.payoutPeriods(n.sum, n.rate, per, n.payout);
      if (periods === null) out = { label: s('lasts'), main: s('forever'), rows: [] };
      else {
        const months = Math.floor((periods * 12) / per);
        const details = f.payoutDetails(n.sum,n.rate,per,n.payout)!;
        out = { label: s('lasts'), main: s('duration', { years: Math.floor(months / 12), months: months % 12 }), rows: [[s('totalOut'), money(details.total), 'pl-a'], [s('planning.finalPayment'), money(details.partial)], [s('planning.fullPayments'), String(details.full)]] };
      }
    }
  } else if (ok && variant === 'roth') {
    const r = f.rothIra(n.balance, n.yearly, n.rate, Math.round(n.years), n.tax, atStart);
    out = { label: s('rothValue'), main: money(r.roth), rows: [[s('taxedValue'), money(r.taxed), 'pl-a'], [s('advantage'), money(r.advantage), 'pl-b'], [s('paidIn'), money(r.paidIn)]], rothRows:r.rows };
  }

  if (ok && variant === 'cashback' && !out) error = s('error.values');
  const exportRows = () => {
    const headings = out?.table ? ['Year','Depreciation','Accumulated','Book value','Currency'] : ['Year','Roth IRA','Taxed account','Paid in','Currency'];
    const rows = out?.table?.map(row => [row.year,row.expense,row.accumulated,row.value,currency]) ??
      out?.rothRows?.map(row => [row.year,row.roth,row.taxed,row.paidIn,currency]) ?? [];
    const url = URL.createObjectURL(new Blob([[headings,...rows].map(row=>row.join(',')).join('\n')],{type:'text/csv;charset=utf-8'}));
    const link=document.createElement('a'); link.href=url; link.download=variant+'-schedule.csv'; link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
  return (
    <div>
      <div className="calc-grid">
        <Card title={s('details')}>
          <div className="controls">
            {select(s('forex.currency'), currency,setCurrency,[['',s('loan.currencyDefault')],...ACCOUNT_CURRENCIES.map(code=>[code,code] as [string,string])])}
            {variant==='roth' && select(s('planning.timing'),atStart?'start':'end',value=>setAtStart(value==='start'),[['end',s('planning.end')],['start',s('planning.start')]])}
            {variant === 'depreciation' && select(s('method'), method, setMethod, [['straight', s('m.straight')], ['declining200', s('m.double')], ['declining150', s('m.150')], ['syd', s('m.syd')]])}
            {variant === 'annuity' && select(s('mode'), fixed ? 'time' : 'amount', (x) => setFixed(x === 'time'), [['amount', s('mode.amount')], ['time', s('mode.time')]])}
            {variant === 'annuity' && select(s('often'), perYear, setPerYear, [['12', s('monthly')], ['1', s('yearly1')]])}
            {keys.map((k) => <Field key={k} label={s(k)} value={v[k]} onChange={(x) => setV({ ...v, [k]: x })} />)}
          </div>
        </Card>
        <Card title={s('results')}>
          {out ? (
            <div role="status" aria-live="polite">
              <p className="calc-result">{out.label}: <strong data-testid="pl-main">{out.main}</strong></p>
              <dl className="result-list">{out.rows.map(([label, value, id]) => <div key={label}><dt>{label}</dt><dd data-testid={id}>{value}</dd></div>)}</dl>
              <p className="muted note">{variant === 'roth' ? s('rothNote') : s('note')}</p>
            </div>
          ) : error ? <p className="error" role="status">{error}</p> : <p className="muted">{s('prompt')}</p>}
        </Card>
      </div>
      {out?.table && (
        <div className="schedule">
          <h2>{s('schedule')}</h2>
          <div className="actions"><button className="btn" type="button" onClick={exportRows}>{s('common.download')} CSV</button></div>
          <div className="table-wrap">
            <table>
              <thead><tr><th scope="col">{s('col.year')}</th><th scope="col">{s('col.expense')}</th><th scope="col">{s('col.total')}</th><th scope="col">{s('col.value')}</th></tr></thead>
              <tbody>
                {out.table.map((x) => <tr key={x.year}><th scope="row">{x.year}</th><td>{money(x.expense)}</td><td>{money(x.accumulated)}</td><td>{money(x.value)}</td></tr>)}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {out?.rothRows && <div className="schedule">
        <h2>{s('schedule')}</h2>
        <div className="actions"><button className="btn" type="button" onClick={exportRows}>{s('common.download')} CSV</button></div>
        <div className="table-wrap"><table>
          <thead><tr><th scope="col">{s('col.year')}</th><th scope="col">{s('rothValue')}</th><th scope="col">{s('taxedValue')}</th><th scope="col">{s('paidIn')}</th></tr></thead>
          <tbody>{out.rothRows.map(row=><tr key={row.year}><th scope="row">{row.year}</th><td>{money(row.roth)}</td><td>{money(row.taxed)}</td><td>{money(row.paidIn)}</td></tr>)}</tbody>
        </table></div>
      </div>}
    </div>
  );
}
