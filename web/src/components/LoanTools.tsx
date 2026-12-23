'use client';

import { useState } from 'react';
import { yearlySummary } from '@/lib/finance/loan';
import { LOAN_MONTHS_MAX, apr, carLoanAmount, payment, run, type Run } from '@/lib/finance/loanplus';
import { useScreen } from '@/i18n/Screen';
import { Card, Field, num } from './CalcParts';
import { Regional, useMoney } from './Regional';
import { areaOf, currencyOf, type Region } from '@/lib/region';
import { ACCOUNT_CURRENCIES, formatAccountMoney } from '@/lib/finance/money';

export type LoanVariant = 'auto' | 'payment' | 'amortization' | 'personal' | 'business' | 'student';

// Starting values and the extra inputs each calculator shows.
const DEFAULTS: Record<LoanVariant, { amount: string; rate: string; years: string; extra?: string; fee?: string }> = {
  auto: { amount: '30000', rate: '7', years: '5' },
  payment: { amount: '20000', rate: '8', years: '5' },
  amortization: { amount: '200000', rate: '6.5', years: '30', extra: '0' },
  personal: { amount: '10000', rate: '11', years: '3', fee: '3' },
  business: { amount: '50000', rate: '9', years: '5', fee: '1000' },
  student: { amount: '30000', rate: '6', years: '10', extra: '50' },
};

// Example car figures. Where listed prices already include tax, sales tax starts at 0.
const CAR = {
  us: { amount: '30000', rate: '7', tax: '7', down: '3000', fee: '500' },
  ca: { amount: '40000', rate: '7', tax: '13', down: '4000', fee: '500' },
  gb: { amount: '20000', rate: '8', tax: '0', down: '2000', fee: '0' },
  eu: { amount: '25000', rate: '6', tax: '0', down: '2500', fee: '0' },
  other: { amount: '30000', rate: '7', tax: '7', down: '3000', fee: '500' },
};

export function LoanTools({ variant }: { variant: LoanVariant }) {
  if (variant !== 'auto') return <Loan variant={variant} region="other" />;
  return <Regional>{(r) => <Loan variant={variant} region={r} />}</Regional>;
}

function Loan({ variant, region }: { variant: LoanVariant; region: Region }) {
  const { s, locale } = useScreen();
  const regionMoney = useMoney();
  const [currency, setCurrency] = useState('');
  const formatMoney = (value: number) => currency ? formatAccountMoney(value,locale,currency) : regionMoney(value);
  const car0 = CAR[areaOf(region)];
  const d = variant === 'auto' ? { ...DEFAULTS.auto, amount: car0.amount, rate: car0.rate } : DEFAULTS[variant];
  const [amount, setAmount] = useState(d.amount);
  const [down, setDown] = useState(car0.down);
  const [trade, setTrade] = useState('0');
  const [tax, setTax] = useState(car0.tax);
  const [fee, setFee] = useState(variant === 'auto' ? car0.fee : d.fee ?? '0');
  const [rate, setRate] = useState(d.rate);
  const [years, setYears] = useState(d.years);
  const [extraMonths, setExtraMonths] = useState('0');
  const [lump, setLump] = useState('0');
  const [lumpMonth, setLumpMonth] = useState('1');
  const [taxAfterTrade, setTaxAfterTrade] = useState(true);
  const [extra, setExtra] = useState(d.extra ?? '0');
  const [mode, setMode] = useState<'term' | 'payment'>('term');
  const [fixed, setFixed] = useState('400');

  const a = num(amount), r = num(rate), y = num(years);
  const hasExtra = variant !== 'payment' || mode === 'term';
  const hasFee = variant === 'auto' || variant === 'personal' || variant === 'business';
  const byPayment = variant === 'payment' && mode === 'payment';
  const e = hasExtra ? num(extra) ?? 0 : 0;
  const oneTime = hasExtra ? num(lump) ?? 0 : 0;
  const oneTimeMonth = hasExtra ? num(lumpMonth) : 1;
  const addedMonths = num(extraMonths);
  const f = hasFee ? num(fee) ?? 0 : 0;
  const car = variant === 'auto' ? [num(down) ?? 0, num(trade) ?? 0, num(tax) ?? 0] : [0, 0, 0];
  const months = y === null || addedMonths === null ? null : Math.round(y * 12) + addedMonths;
  const pay = num(fixed);

  let error = '';
  let principal: number | null = a;
  if ([a, r, e, f, oneTime, ...car].some((v) => v !== null && v < 0) || (a !== null && (a === 0 || a > 1e12))) error = s('error.values');
  else if (r !== null && r > 100) error = s('error.rate');
  else if ((variant === 'personal' && f >= 100) || (variant === 'business' && a !== null && f >= a)) error = s('loan.invalidFee');
  else if (!byPayment && (months === null || months < 1 || months > LOAN_MONTHS_MAX || y! < 0 || addedMonths! < 0 || addedMonths! > 11 || !Number.isInteger(addedMonths))) error = s('error.term');
  else if (oneTime > 0 && (oneTimeMonth === null || !Number.isInteger(oneTimeMonth) || oneTimeMonth < 1 || (months !== null && oneTimeMonth > months))) error = s('loan.invalidLump');
  else if (variant === 'auto' && a !== null) {
    principal = carLoanAmount(a, car[0], car[1], car[2], f, taxAfterTrade);
    if (principal <= 0) error = s('error.nothing');
  }

  let result: Run | null = null;
  let base: Run | null = null;
  let monthly = 0;
  if (!error && principal !== null && r !== null) {
    if (byPayment) {
      if (pay !== null && pay > 0) {
        monthly = pay;
        result = run(principal, r, pay);
        if (!result) error = s('error.low');
      }
    } else if (months !== null) {
      monthly = payment(principal, r, months);
      base = run(principal, r, monthly, months);
      result = e > 0 || oneTime > 0 ? run(principal, r, monthly + e, months, oneTime, oneTimeMonth ?? 1) : base;
      if (!result) error = s('error.low');
    }
  }

  // Fees come out of a personal or business loan, so the true yearly cost is higher than the rate.
  const received = principal !== null && (variant === 'personal' || variant === 'business') ? principal - (variant === 'personal' ? (principal * f) / 100 : f) : null;
  const trueRate = result && received !== null ? apr(received, result.rows.map((x) => x.payment)) : null;
  // s('amount') s('price') s('balance') s('fees') s('feePct')
  const duration = (m: number) => s('duration', { years: Math.floor(m / 12), months: m % 12 });
  function download() {
    if (!result) return;
    const lines = ['Month,Payment,Interest,Principal,Balance,Currency', ...result.rows.map(item =>
      [item.month, item.payment.toFixed(2), item.interest.toFixed(2), item.principal.toFixed(2), item.balance.toFixed(2), currency || currencyOf(region) || ''].join(','))];
    const url = URL.createObjectURL(new Blob([lines.join('\n')], {type:'text/csv;charset=utf-8'}));
    const link = document.createElement('a');
    link.href=url; link.download=variant+'-repayment-schedule.csv'; link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  const row = (label: string, value: string, id?: string) => <div><dt>{label}</dt><dd data-testid={id}>{value}</dd></div>;

  return (
    <div>
      <div className="calc-grid">
        <Card title={s('details')}>
          <div className="controls">
            <label className="field"><span>{s('forex.currency')}</span>
              <select value={currency} onChange={event=>setCurrency(event.target.value)}>
                <option value="">{s('loan.currencyDefault')}</option>
                {ACCOUNT_CURRENCIES.map(code=><option key={code}>{code}</option>)}
              </select>
            </label>
            {variant === 'payment' && (
              <label className="field"><span>{s('mode')}</span>
                <select value={mode} onChange={(ev) => setMode(ev.target.value as 'term' | 'payment')}>
                  <option value="term">{s('modeTerm')}</option>
                  <option value="payment">{s('modePayment')}</option>
                </select></label>
            )}
            <Field label={s(variant === 'auto' ? 'price' : variant === 'student' ? 'balance' : 'amount')} value={amount} onChange={setAmount} />
            {variant === 'auto' && (
              <>
                <Field label={s('down')} value={down} onChange={setDown} />
                <Field label={s('trade')} value={trade} onChange={setTrade} />
                <Field label={s('tax')} value={tax} onChange={setTax} />
                <label className="field"><span>{s('loan.taxBasis')}</span><select value={taxAfterTrade?'after':'before'} onChange={event=>setTaxAfterTrade(event.target.value==='after')}><option value="after">{s('loan.afterTrade')}</option><option value="before">{s('loan.beforeTrade')}</option></select></label>
              </>
            )}
            {hasFee && <Field label={s(variant === 'personal' ? 'feePct' : 'fees')} value={fee} onChange={setFee} />}
            <Field label={s('rate')} value={rate} onChange={setRate} />
            {byPayment ? <Field label={s('fixed')} value={fixed} onChange={setFixed} /> : <><Field label={s('years')} value={years} onChange={setYears} /><Field label={s('deposit.months')} value={extraMonths} onChange={setExtraMonths}/></>}
            {hasExtra && <><Field label={s('extra')} value={extra} onChange={setExtra} /><Field label={s('loan.lump')} value={lump} onChange={setLump}/>{oneTime > 0 && <Field label={s('loan.lumpMonth')} value={lumpMonth} onChange={setLumpMonth}/>}</>}
          </div>
          {error && <p className="error" role="status">{error}</p>}
        </Card>
        <Card title={s('results')}>
          {result && !error ? (
            <div role="status" aria-live="polite">
              <p className="calc-result">{byPayment ? s('payoff') : s('monthly')} <strong data-testid="lt-main">{byPayment ? duration(result.months) : formatMoney(monthly)}</strong></p>
              <dl className="result-list">
                {variant === 'auto' && row(s('financed'), formatMoney(principal!), 'lt-financed')}
                {row(s('totalInterest'), formatMoney(result.totalInterest), 'lt-interest')}
                {row(s('totalPaid'), formatMoney(result.totalPaid), 'lt-total')}
                {received !== null && row(s('received'), formatMoney(received), 'lt-received')}
                {received !== null && row(s('apr.cost'),formatMoney(result.totalPaid-received),'lt-cost')}
                {e > 0 && row(s('loan.actualPayment'),formatMoney(monthly+e),'lt-actual')}
                {trueRate !== null && row(s('apr'), `${trueRate.toFixed(2)}%`, 'lt-apr')}
                {(e > 0 || oneTime > 0) && base && row(s('payoff'), duration(result.months), 'lt-payoff')}
                {(e > 0 || oneTime > 0) && base && row(s('saved'), formatMoney(base.totalInterest - result.totalInterest), 'lt-saved')}
                {(e > 0 || oneTime > 0) && base && row(s('loan.monthsSaved'),String(base.months-result.months),'lt-months-saved')}
              </dl>
              <p className="muted note">{s('note')}</p>
            </div>
          ) : <p className="muted">{s('prompt')}</p>}
        </Card>
      </div>

      {result && !error && (
        <div className="schedule">
          <h2>{s('schedule')}</h2>
          <div className="actions"><button type="button" className="btn" onClick={download}>{s('common.download')} CSV</button></div>
          <div className="table-wrap">
            <table>
              <thead><tr><th scope="col">{s('col.year')}</th><th scope="col">{s('col.paid')}</th><th scope="col">{s('col.interest')}</th><th scope="col">{s('col.principal')}</th><th scope="col">{s('col.balance')}</th></tr></thead>
              <tbody>
                {yearlySummary(result.rows).map((x) => (
                  <tr key={x.year}><th scope="row">{x.year}</th><td>{formatMoney(x.payment)}</td><td>{formatMoney(x.interest)}</td><td>{formatMoney(x.principal)}</td><td>{formatMoney(x.balance)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <details>
            <summary>{s('showAll', { n: result.rows.length })}</summary>
            <div className="table-wrap">
              <table>
                <thead><tr><th scope="col">{s('col.month')}</th><th scope="col">{s('col.payment')}</th><th scope="col">{s('col.interest')}</th><th scope="col">{s('col.principal')}</th><th scope="col">{s('col.balance')}</th></tr></thead>
                <tbody>
                  {result.rows.map((x) => (
                    <tr key={x.month}><th scope="row">{x.month}</th><td>{formatMoney(x.payment)}</td><td>{formatMoney(x.interest)}</td><td>{formatMoney(x.principal)}</td><td>{formatMoney(x.balance)}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </div>
      )}
    </div>
  );
}
