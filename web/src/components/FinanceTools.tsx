'use client';

import { useState, type ReactNode } from 'react';
import { formatMoney } from '@/lib/finance/money';
import * as f from '@/lib/finance/invest';
import { useScreen } from '@/i18n/Screen';
import { Card, Field, num } from './CalcParts';

export type FinanceVariant = 'finance' | 'rate' | 'simple' | 'apr' | 'irr' | 'bond';
type Out = { label: string; main: string; rows: [string, string, string?][] } | null;

const pct = (n: number) => `${n.toFixed(3)}%`;

export function FinanceTools({ variant }: { variant: FinanceVariant }) {
  const { s } = useScreen();
  const start: Record<string, string> = {
    pv: '10000', pmt: '200', fv: '50000', rate: variant === 'simple' ? '6' : variant === 'apr' ? '6.5' : '6', periods: '120',
    amount: variant === 'apr' ? '200000' : variant === 'simple' ? '5000' : '20000', payment: '400', months: '60', time: '3', years: variant === 'apr' ? '30' : '10',
    added: '3000', paid: '2000', flows: '-10000\n3000\n4000\n5000\n2000', discount: '10', face: '1000', coupon: '5', yield: '6', price: '950',
  };
  const [v, setV] = useState(start);
  const [solve, setSolve] = useState<'fv' | 'pv' | 'pmt' | 'periods' | 'rate'>('fv');
  const [perYear, setPerYear] = useState(variant === 'bond' ? '2' : '12');
  const [unit, setUnit] = useState<'years' | 'months' | 'days'>('years');
  const [mode, setMode] = useState<'price' | 'yield'>('price');
  // s('fv') s('pv') s('pmt') s('periods') s('rate') s('amount') s('payment') s('months') s('time') s('years') s('added') s('paid') s('discount') s('face') s('coupon') s('yield') s('price') s('solve') s('perYear') s('unit') s('mode') s('freq')
  const n = (k: string) => num(v[k]);
  const field = (k: string, label: string) => <Field label={s(label)} value={v[k]} onChange={(x) => setV({ ...v, [k]: x })} />;
  const select = <T extends string>(label: string, value: T, set: (x: T) => void, options: [T, string][]) => (
    <label className="field"><span>{s(label)}</span>
      <select value={value} onChange={(e) => set(e.target.value as T)}>{options.map(([id, text]) => <option key={id} value={id}>{text}</option>)}</select></label>
  );
  // All inputs that are needed are present, zero or more and not absurdly large.
  const ok = (...xs: (number | null)[]): boolean => xs.every((x) => x !== null && x >= 0 && x <= 1e12);

  let inputs: ReactNode = null;
  let out: Out = null;
  let error = '';
  const none = () => { error = s('error.none'); };

  if (variant === 'finance') {
    inputs = (
      <>
        {select('solve', solve, setSolve, [['fv', s('fv')], ['pv', s('pv')], ['pmt', s('pmt')], ['periods', s('periods')], ['rate', s('rate')]])}
        {solve !== 'pv' && field('pv', 'pv')}
        {solve !== 'pmt' && field('pmt', 'pmt')}
        {solve !== 'fv' && field('fv', 'fv')}
        {solve !== 'rate' && field('rate', 'rate')}
        {solve !== 'periods' && field('periods', 'periods')}
        {select('perYear', perYear, setPerYear, [['12', s('monthly')], ['4', s('quarterly')], ['1', s('yearly')]])}
      </>
    );
    let [pv, pmt, fv, rate, N] = [n('pv'), n('pmt'), n('fv'), n('rate'), n('periods')];
    const need = { fv: [pv, pmt, rate, N], pv: [fv, pmt, rate, N], pmt: [fv, pv, rate, N], periods: [fv, pv, pmt, rate], rate: [fv, pv, pmt, N] }[solve];
    const i = (rate ?? 0) / 100 / Number(perYear);
    if (ok(...need) && (rate ?? 0) <= 100 && (N ?? 0) <= 1200) {
      if (solve === 'fv') fv = f.futureValue(pv!, pmt!, i, N!);
      if (solve === 'pv') pv = f.presentValue(fv!, pmt!, i, N!);
      if (solve === 'pmt') pmt = N! > 0 ? f.periodPayment(fv!, pv!, i, N!) : null;
      if (solve === 'periods') N = f.periodCount(fv!, pv!, pmt!, i);
      if (solve === 'rate') { const r = N! > 0 ? f.periodRate(fv!, pv!, pmt!, N!) : null; rate = r === null ? null : r * 100 * Number(perYear); }
      const value = { fv, pv, pmt, periods: N, rate }[solve];
      if (value === null || !Number.isFinite(value) || value < 0) none();
      else {
        const main = solve === 'rate' ? pct(value) : solve === 'periods' ? value.toFixed(1) : formatMoney(value);
        const put = pv! + pmt! * N!;
        out = { label: s(solve), main, rows: [[s('contributed'), formatMoney(put), 'ft-a'], [s('totalInterest'), formatMoney(fv! - put), 'ft-b']] };
      }
    }
  } else if (variant === 'rate') {
    inputs = <>{field('amount', 'amount')}{field('payment', 'payment')}{field('months', 'months')}</>;
    const [a, p, m] = [n('amount'), n('payment'), n('months')];
    if (ok(a, p, m) && a! > 0 && m! >= 1 && m! <= 1200) {
      const r = f.loanRate(a!, p!, m!);
      if (r === null) none();
      else out = { label: s('rate'), main: pct(r), rows: [[s('totalPaid'), formatMoney(p! * m!), 'ft-a'], [s('totalInterest'), formatMoney(p! * m! - a!), 'ft-b']] };
    }
  } else if (variant === 'simple') {
    inputs = <>{field('amount', 'amount')}{field('rate', 'rate')}{field('time', 'time')}{select('unit', unit, setUnit, [['years', s('unit.years')], ['months', s('unit.months')], ['days', s('unit.days')]])}</>;
    const [a, r, t] = [n('amount'), n('rate'), n('time')];
    if (ok(a, r, t) && r! <= 1000 && t! <= 100000) {
      const interest = f.simpleInterest(a!, r!, t! / { years: 1, months: 12, days: 365 }[unit]);
      out = { label: s('totalInterest'), main: formatMoney(interest), rows: [[s('total'), formatMoney(a! + interest), 'ft-a']] };
    }
  } else if (variant === 'apr') {
    inputs = <>{field('amount', 'amount')}{field('rate', 'rate')}{field('years', 'years')}{field('added', 'added')}{field('paid', 'paid')}</>;
    const [a, r, y, added, paid] = [n('amount'), n('rate'), n('years'), n('added') ?? 0, n('paid') ?? 0];
    const m = y === null ? 0 : Math.round(y * 12);
    if (ok(a, r, y, added, paid) && a! > 0 && r! <= 100 && m >= 1 && m <= 600) {
      const x = f.loanApr(a!, r!, m, added, paid);
      if (x.apr === null) none();
      else out = { label: s('apr'), main: pct(x.apr), rows: [[s('monthlyPayment'), formatMoney(x.monthly), 'ft-a'], [s('totalPaid'), formatMoney(x.totalPaid), 'ft-b']] };
    }
  } else if (variant === 'irr') {
    inputs = (
      <>
        <label className="field"><span>{s('flows')}</span>
          <textarea className="wc-text" rows={7} inputMode="text" value={v.flows} onChange={(e) => setV({ ...v, flows: e.target.value })} spellCheck={false} /></label>
        {field('discount', 'discount')}
      </>
    );
    const flows = v.flows.split(/[\n;]+/).map((x) => x.trim()).filter(Boolean).map(Number);
    const d = n('discount');
    if (flows.length >= 2 && flows.length <= 600 && flows.every(Number.isFinite)) {
      const r = f.irr(flows);
      if (r === null) none();
      else {
        const rows: [string, string, string?][] = [[s('netGain'), formatMoney(flows.reduce((a, b) => a + b, 0)), 'ft-a']];
        if (d !== null && d >= 0 && d <= 1000) rows.push([s('npv'), formatMoney(f.npv(d / 100, flows)), 'ft-b']);
        out = { label: s('irr'), main: pct(r), rows };
      }
    } else if (flows.some((x) => !Number.isFinite(x))) error = s('error.values');
  } else {
    inputs = (
      <>
        {select('mode', mode, setMode, [['price', s('mode.price')], ['yield', s('mode.yield')]])}
        {field('face', 'face')}{field('coupon', 'coupon')}
        {mode === 'price' ? field('yield', 'yield') : field('price', 'price')}
        {field('years', 'years')}
        {select('freq', perYear, setPerYear, [['1', s('yearly')], ['2', s('halfYearly')], ['4', s('quarterly')]])}
      </>
    );
    const [face, coupon, y, price, years] = [n('face'), n('coupon'), n('yield'), n('price'), n('years')];
    const per = Number(perYear);
    if (ok(face, coupon, years, mode === 'price' ? y : price) && face! > 0 && years! > 0 && years! <= 100 && coupon! <= 100) {
      const payout = formatMoney((face! * coupon!) / 100 / per);
      if (mode === 'price') {
        const p = f.bondPrice(face!, coupon!, y!, years!, per);
        out = { label: s('bondPrice'), main: formatMoney(p), rows: [[s('currentYield'), pct((face! * coupon!) / p), 'ft-a'], [s('couponPay'), payout, 'ft-b']] };
      } else {
        const r = price! > 0 ? f.bondYield(face!, coupon!, price!, years!, per) : null;
        if (r === null) none();
        else out = { label: s('bondYield'), main: pct(r), rows: [[s('currentYield'), pct((face! * coupon!) / price!), 'ft-a'], [s('couponPay'), payout, 'ft-b']] };
      }
    }
  }

  return (
    <div className="calc-grid">
      <Card title={s('details')}>
        <div className="controls">{inputs}</div>
      </Card>
      <Card title={s('results')}>
        {out ? (
          <div role="status" aria-live="polite">
            <p className="calc-result">{out.label}: <strong data-testid="ft-main">{out.main}</strong></p>
            <dl className="result-list">{out.rows.map(([label, value, id]) => <div key={label}><dt>{label}</dt><dd data-testid={id}>{value}</dd></div>)}</dl>
            <p className="muted note">{s('note')}</p>
          </div>
        ) : error ? <p className="error" role="status">{error}</p> : <p className="muted">{s('prompt')}</p>}
      </Card>
    </div>
  );
}
