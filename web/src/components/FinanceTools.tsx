'use client';

import { useState, type ReactNode } from 'react';
import { ACCOUNT_CURRENCIES, formatAccountMoney } from '@/lib/finance/money';
import { apy } from '@/lib/finance/growth';
import * as f from '@/lib/finance/invest';
import { useScreen } from '@/i18n/Screen';
import { Card, Field, num } from './CalcParts';

export type FinanceVariant = 'finance' | 'rate' | 'simple' | 'apr' | 'irr' | 'bond';
type Out = { label: string; main: string; rows: [string, string, string?][] } | null;

const pct = (n: number) => `${n.toFixed(3)}%`;

export function FinanceTools({ variant }: { variant: FinanceVariant }) {
  const { s, locale } = useScreen();
  const [currency, setCurrency] = useState('USD');
  const [beginning, setBeginning] = useState(false);
  const [dayBasis, setDayBasis] = useState('365');
  const [irrFrequency, setIrrFrequency] = useState('1');
  const [simpleSolve, setSimpleSolve] = useState<'interest'|'amount'|'rate'|'time'>('interest');
  const money = (value: number) => formatAccountMoney(value, locale, currency);
  const percent = (value: number) => Number.isFinite(value) ? pct(value) : '—';
  const start: Record<string, string> = {
    pv: '10000', pmt: '200', fv: '50000', rate: variant === 'simple' ? '6' : variant === 'apr' ? '6.5' : '6', periods: '120',
    amount: variant === 'apr' ? '200000' : variant === 'simple' ? '5000' : '20000', payment: '400', months: '60', time: '3', years: variant === 'apr' ? '30' : '10',
    added: '3000', paid: '2000', interest: '900', flows: '-10000\n3000\n4000\n5000\n2000', discount: '10', face: '1000', coupon: '5', yield: '6', price: '950',
  };
  const [v, setV] = useState(start);
  const [solve, setSolve] = useState<'fv' | 'pv' | 'pmt' | 'periods' | 'rate'>('fv');
  const [perYear, setPerYear] = useState(variant === 'bond' ? '2' : '12');
  const [unit, setUnit] = useState<'years' | 'months' | 'days'>('years');
  const [mode, setMode] = useState<'price' | 'yield'>('price');
  // s('forex.timing') s('simple.dayBasis') s('fv') s('pv') s('pmt') s('periods') s('rate') s('amount') s('payment') s('months') s('time') s('years') s('added') s('paid') s('discount') s('face') s('coupon') s('yield') s('price') s('solve') s('perYear') s('unit') s('mode') s('freq')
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
  let warning = '';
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
        {select('perYear', perYear, setPerYear, [['12', s('monthly')], ['4', s('quarterly')], ['2', s('halfYearly')], ['1', s('yearly')]])}
        {select('forex.timing', beginning ? 'start' : 'end', v => setBeginning(v === 'start'), [['end',s('forex.end')],['start',s('forex.beginning')]])}
      </>
    );
    let [pv, pmt, fv, rate, N] = [n('pv'), n('pmt'), n('fv'), n('rate'), n('periods')];
    const need = { fv: [pv, pmt, rate, N], pv: [fv, pmt, rate, N], pmt: [fv, pv, rate, N], periods: [fv, pv, pmt, rate], rate: [fv, pv, pmt, N] }[solve];
    const i = (rate ?? 0) / 100 / Number(perYear);
    if (ok(...need) && (rate ?? 0) <= 100 && (N ?? 0) <= 1200) {
      if (solve === 'fv') fv = f.futureValue(pv!, pmt!, i, N!, beginning);
      if (solve === 'pv') pv = f.presentValue(fv!, pmt!, i, N!, beginning);
      if (solve === 'pmt') pmt = N! > 0 ? f.periodPayment(fv!, pv!, i, N!, beginning) : null;
      if (solve === 'periods') N = f.periodCount(fv!, pv!, pmt!, i, beginning);
      if (solve === 'rate') { const r = N! > 0 ? f.periodRate(fv!, pv!, pmt!, N!, beginning) : null; rate = r === null ? null : r * 100 * Number(perYear); }
      const value = { fv, pv, pmt, periods: N, rate }[solve];
      if (value === null || !Number.isFinite(value) || value < 0) none();
      else {
        const main = solve === 'rate' ? pct(value) : solve === 'periods' ? value.toFixed(1) : money(value);
        const put = pv! + pmt! * N!;
        out = { label: s(solve), main, rows: [[s('contributed'), money(put), 'ft-a'], [s('totalInterest'), money(fv! - put), 'ft-b']] };
      }
    }
  } else if (variant === 'rate') {
    inputs = <>{field('amount', 'amount')}{field('payment', 'payment')}{field('months', 'months')}</>;
    const [a, p, m] = [n('amount'), n('payment'), n('months')];
    if (ok(a, p, m) && a! > 0 && m! >= 1 && m! <= 1200 && Number.isInteger(m!)) {
      const r = f.loanRate(a!, p!, m!);
      if (r === null) none();
      else out = { label: s('rate'), main: pct(r), rows: [[s('totalPaid'), money(p! * m!), 'ft-a'], [s('totalInterest'), money(p! * m! - a!), 'ft-b'], [s('apy'), percent(apy(r, 12)), 'ft-c']] };
    }
  } else if (variant === 'simple') {
    inputs = <>
      {select('solve', simpleSolve, setSimpleSolve, [['interest',s('totalInterest')],['amount',s('simple.principal')],['rate',s('rate')],['time',s('time')]])}
      {simpleSolve !== 'amount' && field('amount', 'simple.principal')}
      {simpleSolve !== 'rate' && field('rate', 'rate')}
      {simpleSolve !== 'time' && field('time', 'time')}
      {simpleSolve !== 'interest' && field('interest', 'totalInterest')}
      {select('unit', unit, setUnit, [['years', s('unit.years')], ['months', s('unit.months')], ['days', s('unit.days')]])}
      {unit === 'days' && select('simple.dayBasis',dayBasis,setDayBasis,[['365','365'],['360','360']])}
    </>;
    let [a, r, t, interest] = [n('amount'), n('rate'), n('time'), n('interest')];
    const factor = {years:1,months:12,days:Number(dayBasis)}[unit];
    const necessary = {interest:[a,r,t],amount:[interest,r,t],rate:[interest,a,t],time:[interest,a,r]}[simpleSolve];
    if (ok(...necessary)) {
      if (simpleSolve === 'interest') interest = f.simpleInterest(a!,r!,t!/factor);
      if (simpleSolve === 'amount') a = r! > 0 && t! > 0 ? interest!/(r!/100*t!/factor) : null;
      if (simpleSolve === 'rate') r = a! > 0 && t! > 0 ? interest!*100/(a!*t!/factor) : null;
      if (simpleSolve === 'time') t = a! > 0 && r! > 0 ? interest!*100*factor/(a!*r!) : null;
      const value = {interest,amount:a,rate:r,time:t}[simpleSolve];
      if (value === null || !Number.isFinite(value) || value > 1e15) none();
      else {
        const label = {interest:s('totalInterest'), amount:s('simple.principal'), rate:s('rate'), time:s('time')}[simpleSolve];
        const main = simpleSolve === 'rate' ? percent(value) : simpleSolve === 'time' ? value.toLocaleString(locale,{maximumFractionDigits:4}) : money(value);
        out = {label,main,rows:[[s('total'), money(a!+interest!), 'ft-a'],[s('totalInterest'),money(interest!),'ft-b']]};
      }
    }
  } else if (variant === 'apr') {
    inputs = <>{field('amount', 'amount')}{field('rate', 'rate')}{field('years', 'years')}{field('added', 'added')}{field('paid', 'paid')}</>;
    const [a, r, y, added, paid] = [n('amount'), n('rate'), n('years'), n('added') ?? 0, n('paid') ?? 0];
    const m = y === null ? 0 : Math.round(y * 12);
    if (ok(a, r, y, added, paid) && a! > 0 && r! <= 100 && m >= 1 && m <= 600 && paid < a!) {
      const x = f.loanApr(a!, r!, m, added, paid);
      if (x.apr === null) none();
      else out = { label: s('apr'), main: pct(x.apr), rows: [[s('monthlyPayment'), money(x.monthly), 'ft-a'], [s('totalPaid'), money(x.totalPaid), 'ft-b'], [s('apr.fees'),money(added+paid),'ft-c'],[s('apr.cost'),money(x.totalPaid-a!),'ft-d']] };
    }
  } else if (variant === 'irr') {
    inputs = (
      <>
        <label className="field"><span>{s('flows')}</span>
          <textarea className="wc-text" rows={7} inputMode="text" value={v.flows} onChange={(e) => setV({ ...v, flows: e.target.value })} spellCheck={false} /></label>
        {field('discount', 'discount')}
        {select('perYear',irrFrequency,setIrrFrequency,[['1',s('yearly')],['2',s('halfYearly')],['4',s('quarterly')],['12',s('monthly')]])}
      </>
    );
    const flows = v.flows.split(/[\n;]+/).map((x) => x.trim()).filter(Boolean).map(Number);
    const d = n('discount');
    if (flows.length >= 2 && flows.length <= 600 && flows.every(Number.isFinite)) {
      const r = f.irr(flows);
      if (f.cashFlowSignChanges(flows) > 1) warning = s('irr.multiple');
      if (r === null) none();
      else {
        const rows: [string, string, string?][] = [[s('netGain'), money(flows.reduce((a, b) => a + b, 0)), 'ft-a']];
        if (d !== null && d >= 0 && d <= 1000) rows.push([s('npv'), money(f.npv(d / 100, flows)), 'ft-b']);
        if (Number(irrFrequency)>1) rows.push([s('irr.annual'),percent(((1+r/100)**Number(irrFrequency)-1)*100),'ft-c']);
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
    if (ok(face, coupon, years) && (mode === 'price' ? y !== null && y > -100 * per && y <= 1000 : price !== null && price > 0 && price <= 1e12) && face! > 0 && years! > 0 && years! <= 100 && coupon! <= 100) {
      const payout = money((face! * coupon!) / 100 / per);
      if (mode === 'price') {
        const p = f.bondPrice(face!, coupon!, y!, years!, per);
        if (!Number.isFinite(p) || p <= 0 || p > 1e15) none();
        else out = { label: s('bondPrice'), main: money(p), rows: [[s('currentYield'), percent((face! * coupon!) / p), 'ft-a'], [s('couponPay'), payout, 'ft-b'],[s('bond.difference'),money(p-face!),'ft-c']] };
      } else {
        const r = price! > 0 ? f.bondYield(face!, coupon!, price!, years!, per) : null;
        if (r === null) none();
        else out = { label: s('bondYield'), main: pct(r), rows: [[s('currentYield'), percent((face! * coupon!) / price!), 'ft-a'], [s('couponPay'), payout, 'ft-b'],[s('bond.difference'),money(price!-face!),'ft-c']] };
      }
    }
  }

  return (
    <div className="calc-grid">
      <Card title={s('details')}>
        <div className="controls"><label className="field"><span>{s('forex.currency')}</span><select value={currency} onChange={event=>setCurrency(event.target.value)}>{ACCOUNT_CURRENCIES.map(code=><option key={code}>{code}</option>)}</select></label>{inputs}</div>
      </Card>
      <Card title={s('results')}>
        {out ? (
          <div role="status" aria-live="polite">
            <p className="calc-result">{out.label}: <strong data-testid="ft-main">{out.main}</strong></p>
            <dl className="result-list">{out.rows.map(([label, value, id]) => <div key={label}><dt>{label}</dt><dd data-testid={id}>{value}</dd></div>)}</dl>
            {warning && <p className="muted note">{warning}</p>}
            <p className="muted note">{s('note')}</p>
          </div>
        ) : error ? <p className="error" role="status">{error}</p> : <p className="muted">{s('prompt')}</p>}
      </Card>
    </div>
  );
}
