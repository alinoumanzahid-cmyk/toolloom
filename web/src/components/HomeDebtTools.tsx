'use client';

import { useState } from 'react';
import * as f from '@/lib/finance/home';
import { payment } from '@/lib/finance/loanplus';
import type { LoanRow } from '@/lib/finance/loan';
import { ACCOUNT_CURRENCIES, formatAccountMoney } from '@/lib/finance/money';
import { LoanScheduleExport } from './LoanScheduleExport';
import { useScreen } from '@/i18n/Screen';
import { Card, Field, num } from './CalcParts';
import { Regional, useMoney } from './Regional';
import { areaOf, currencyOf, type Area, type Region } from '@/lib/region';

export type HomeDebtVariant = 'afford' | 'rent' | 'property' | 'lease' | 'card' | 'debt';
type Row = [string, string, string?];
type Out = { label: string; main: string; rows: Row[]; schedule?: LoanRow[] } | null;
type DebtText = { balance: string; rate: string; pay: string };

const START: Record<HomeDebtVariant, Record<string, string>> = {
  afford: { income: '90000', debts: '400', down: '40000', rate: '6.5', years: '30', taxPct: '1.1', insurance: '1500', hoa: '0', housingPct: '28', totalPct: '36' },
  rent: { income: '60000', debts: '300', rentPct: '30', utilities: '0' },
  property: { price: '250000', down: '50000', closing: '6000', rate: '7', years: '30', monthlyRent: '2200', vacancy: '5', expenses: '550' },
  lease: { carPrice: '32000', upfront: '2000', residual: '18000', leaseRate: '6', months: '36', salesTax: '7', leaseFees: '0' },
  card: { balance: '5000', rate: '22', monthlyPay: '150', targetMonths: '24' },
  debt: { newRate: '11', newMonths: '36', fee: '3' },
};

// Example figures for each region, where they differ from the ones above.
const LOCAL: Partial<Record<HomeDebtVariant, Partial<Record<Area, Record<string, string>>>>> = {
  afford: {
    ca: { income: '100000', down: '80000', rate: '5', years: '25', taxPct: '0.8', insurance: '1200' },
    gb: { income: '50000', down: '30000', rate: '5', years: '25', taxPct: '0', insurance: '300' },
    eu: { income: '55000', down: '40000', rate: '4', years: '25', taxPct: '0', insurance: '300' },
  },
  rent: { us: { income: '65000' }, ca: { income: '65000' }, gb: { income: '35000' }, eu: { income: '40000' } },
};

export function HomeDebtTools({ variant }: { variant: HomeDebtVariant }) {
  if (variant !== 'afford' && variant !== 'rent') return <HomeDebt variant={variant} region="other" />;
  return <Regional>{(r) => <HomeDebt variant={variant} region={r} />}</Regional>;
}

function HomeDebt({ variant, region }: { variant: HomeDebtVariant; region: Region }) {
  const { s, locale } = useScreen();
  const regionMoney = useMoney();
  const [currency,setCurrency]=useState('');
  const [financeFee,setFinanceFee]=useState(true);
  const money = (value: number)=>currency ? formatAccountMoney(value,locale,currency):regionMoney(value);
  const [v, setV] = useState<Record<string, string>>({ ...START[variant], ...LOCAL[variant]?.[areaOf(region)] });
  const [byMonths, setByMonths] = useState(false);
  const [debts, setDebts] = useState<DebtText[]>([{ balance: '6000', rate: '24', pay: '200' }, { balance: '4000', rate: '20', pay: '150' }, { balance: '2000', rate: '18', pay: '80' }]);
  // s('income') s('debts') s('down') s('rate') s('years') s('taxPct') s('insurance') s('hoa') s('utilities') s('leaseFees') s('housingPct') s('totalPct') s('rentPct') s('price') s('closing') s('monthlyRent') s('vacancy') s('expenses') s('carPrice') s('upfront') s('residual') s('leaseRate') s('months') s('salesTax') s('balance') s('monthlyPay') s('targetMonths') s('newRate') s('newMonths') s('fee')
  const field = (k: string) => <Field key={k} label={s(k)} value={v[k]} onChange={(x) => setV({ ...v, [k]: x })} />;
  const duration = (m: number) => s('duration', { years: Math.floor(m / 12), months: m % 12 });
  const pct = (n: number) => `${n.toFixed(2)}%`;

  const hidden = variant === 'card' ? (byMonths ? 'monthlyPay' : 'targetMonths') : null;
  const keys = Object.keys(START[variant]).filter((k) => k !== hidden);
  const n: Record<string, number> = {};
  let ok = true;
  for (const k of keys) {
    const x = num(v[k]);
    if (x === null || x < 0 || x > 1e12) ok = false;
    else n[k] = x;
  }
  const inRange = (k: string, lo: number, hi: number) => !(k in n) || (n[k] >= lo && n[k] <= hi);
  ok &&= inRange('rate', 0, 200) && inRange('years', 1, 50) && inRange('months', 1, 600) && inRange('newMonths', 1, 600) && inRange('targetMonths', 1, 600) && inRange('vacancy', 0, 100) && inRange('newRate', 0, 200) && inRange('rentPct',0,100) && inRange('housingPct',0,100) && inRange('totalPct',0,100) && inRange('fee',0,100) && inRange('taxPct',0,100) && inRange('salesTax',0,100) && inRange('leaseRate',0,200);

  let out: Out = null;
  let error = '';
  if (ok && variant === 'afford') {
    const r = f.affordability({ income: n.income, debts: n.debts, down: n.down, ratePct: n.rate, years: n.years, taxPct: n.taxPct, insurance: n.insurance, hoa:n.hoa, housingPct: n.housingPct, totalPct: n.totalPct });
    if (!r) error = s('error.none');
    else out = { label: s('homePrice'), main: money(r.price), rows: [[s('loanAmount'), money(r.loan), 'hd-a'], [s('monthlyBudget'), money(r.monthly), 'hd-b'], [s('principalInterest'), money(r.principalInterest)]] };
  } else if (ok && variant === 'rent') {
    const r = f.rentBudget(n.income, n.debts, n.rentPct,n.utilities);
    out = { label: s('rentAfford'), main: money(r.rent), rows: [[s('yearlyRent'), money(r.rent * 12), 'hd-a'], [s('leftOver'), money(n.income / 12 - n.debts - r.rent - n.utilities), 'hd-b']] };
  } else if (ok && variant === 'property' && n.price > 0 && n.down <= n.price) {
    const r = f.rental({ price: n.price, down: n.down, closing: n.closing, ratePct: n.rate, years: n.years, rent: n.monthlyRent, vacancyPct: n.vacancy, expenses: n.expenses });
    out = { label: s('cashFlow'), main: money(r.cashFlow), rows: [[s('noi'), money(r.noi), 'hd-a'], [s('capRate'), pct(r.capRate), 'hd-b'], [s('coc'), r.cashOnCash === null ? '—' : pct(r.cashOnCash)], [s('mortgage'), money(r.mortgage)], [s('property.monthlyCash'),money(r.cashFlow/12)], [s('property.breakEvenRent'),r.breakEvenRent===null?'—':money(r.breakEvenRent)]] };
  } else if (ok && variant === 'lease') {
    if (n.residual > n.carPrice - n.upfront) error = s('error.residual');
    else {
      const r = f.lease(n.carPrice, n.upfront, n.residual, n.leaseRate, Math.round(n.months), n.salesTax,n.leaseFees);
      out = { label: s('monthlyLease'), main: money(r.monthly), rows: [[s('depreciation'), money(r.depreciation), 'hd-a'], [s('financeCharge'), money(r.finance), 'hd-b'], [s('totalLease'), money(r.total)], [s('lease.effective'),money(r.total/Math.round(n.months))]] };
    }
  } else if (ok && variant === 'card' && n.balance > 0) {
    const monthly = byMonths ? payment(n.balance, n.rate, Math.round(n.targetMonths)) : n.monthlyPay;
    const r = f.cardPayoff(n.balance, n.rate, monthly);
    if (!r) error = s('error.low');
    else out = {
      label: byMonths ? s('payNeeded') : s('payoffTime'), main: byMonths ? money(monthly) : duration(r.months),
      rows: [[s('totalInterest'), money(r.totalInterest), 'hd-a'], [s('totalPaid'), money(r.totalPaid), 'hd-b']], schedule:r.rows,
    };
  } else if (ok && variant === 'debt') {
    const list = debts.map((d) => ({ balance: num(d.balance), ratePct: num(d.rate), monthly: num(d.pay) }));
    if (list.every((d): d is f.Debt => d.balance !== null && d.balance > 0 && d.balance <= 1e12 && d.ratePct !== null && d.ratePct >= 0 && d.ratePct <= 200 && d.monthly !== null && d.monthly > 0)) {
      const r = f.consolidate(list, n.newRate, Math.round(n.newMonths), n.fee, financeFee);
      if (!r) error = s('error.low');
      else out = {
        label: s('newPayment'), main: money(r.monthly),
        rows: [
          [r.saving >= 0 ? s('saving') : s('extraCost'), money(Math.abs(r.saving)), 'hd-a'], [s('oldPayment'), money(r.oldMonthly), 'hd-b'],
          [s('oldInterest'), money(r.oldInterest)], [s('newCost'), money(r.newCost)], [s('oldTime'), duration(r.oldMonths)], [s('debt.newTotal'),money(r.totalPaid)],
        ], schedule:r.rows,
      };
    }
  }

  if (ok && variant === 'property' && (n.price <= 0 || n.down > n.price)) error = s('error.values');
  if (!ok && keys.every((k) => v[k].trim() !== '')) error = s('error.values');

  const setDebt = (i: number, key: keyof DebtText, x: string) => setDebts(debts.map((d, j) => (j === i ? { ...d, [key]: x } : d)));

  return (
    <div className="calc-grid">
      <Card title={s('details')}>
        <div className="controls">
          <label className="field"><span>{s('forex.currency')}</span><select value={currency} onChange={event=>setCurrency(event.target.value)}><option value="">{s('loan.currencyDefault')}</option>{ACCOUNT_CURRENCIES.map(code=><option key={code}>{code}</option>)}</select></label>
          {variant === 'card' && (
            <label className="field"><span>{s('mode')}</span>
              <select value={byMonths ? 'payment' : 'time'} onChange={(e) => setByMonths(e.target.value === 'payment')}>
                <option value="time">{s('mode.time')}</option><option value="payment">{s('mode.payment')}</option>
              </select></label>
          )}
          {variant === 'debt' && debts.map((d, i) => (
            <div key={i} className="stack-form">
              <Field label={s('debtBalance', { n: i + 1 })} value={d.balance} onChange={(x) => setDebt(i, 'balance', x)} />
              <Field label={s('debtRate', { n: i + 1 })} value={d.rate} onChange={(x) => setDebt(i, 'rate', x)} />
              <Field label={s('debtPay', { n: i + 1 })} value={d.pay} onChange={(x) => setDebt(i, 'pay', x)} />
              {debts.length>1 && <button type="button" className="btn btn-quiet" onClick={()=>setDebts(debts.filter((_,j)=>j!==i))}>{s('common.remove')}</button>}
            </div>
          ))}
          {variant === 'debt' && debts.length < 10 && (
            <button type="button" className="btn" onClick={() => setDebts([...debts, { balance: '1000', rate: '20', pay: '50' }])}>{s('addDebt')}</button>
          )}
          {keys.map(field)}
          {variant==='debt' && <label className="field"><span>{s('debt.feeMode')}</span><select value={financeFee?'financed':'upfront'} onChange={event=>setFinanceFee(event.target.value==='financed')}><option value="financed">{s('debt.financed')}</option><option value="upfront">{s('debt.upfront')}</option></select></label>}
        </div>
      </Card>
      <Card title={s('results')}>
        {out ? (
          <div role="status" aria-live="polite">
            <p className="calc-result">{out.label}: <strong data-testid="hd-main">{out.main}</strong></p>
            <dl className="result-list">{out.rows.map(([label, value, id]) => <div key={label}><dt>{label}</dt><dd data-testid={id}>{value}</dd></div>)}</dl>
            <p className="muted note">{s('note')}</p>
            {out.schedule && <LoanScheduleExport rows={out.schedule} currency={currency||currencyOf(region)||''} filename={variant+'-repayment-schedule.csv'}/>}
          </div>
        ) : error ? <p className="error" role="status">{error}</p> : <p className="muted">{s('prompt')}</p>}
      </Card>
    </div>
  );
}
