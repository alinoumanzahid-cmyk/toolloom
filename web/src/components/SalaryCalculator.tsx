'use client';

import { useState } from 'react';
import { ACCOUNT_CURRENCIES, formatAccountMoney } from '@/lib/finance/money';
import { PERIODS, salary, takeHome, type Period } from '@/lib/finance/salary';
import { useScreen } from '@/i18n/Screen';
import { Card, Field, num, numOrZero } from './CalcParts';
import { Regional, useMoney } from './Regional';
import { areaOf, type Region } from '@/lib/region';

const START_PAY = { us: '60000', ca: '60000', gb: '35000', eu: '40000', other: '52000' };

export function SalaryCalculator() {
  return <Regional>{(r) => <Salary region={r} />}</Regional>;
}

function Salary({ region }: { region: Region }) {
  const { s,locale } = useScreen();
  const regionalMoney = useMoney();
  const [currency,setCurrency] = useState('');
  const [bonus,setBonus] = useState('0');
  const formatMoney = (value:number)=>currency?formatAccountMoney(value,locale,currency):regionalMoney(value);
  const [amount, setAmount] = useState(START_PAY[areaOf(region)]);
  const [period, setPeriod] = useState<Period>('year');
  const [hours, setHours] = useState('40');
  const [days, setDays] = useState('5');
  const [weeks, setWeeks] = useState('52');
  const [tax, setTax] = useState('');
  const [ded, setDed] = useState('');
  const [fixed, setFixed] = useState('');

  // s('period.hour') s('period.day') s('period.week') s('period.fortnight') s('period.month') s('period.year')
  const a = num(amount), h = num(hours), d = num(days), w = num(weeks), annualBonus = numOrZero(bonus);
  let error = '';
  if (annualBonus===null || annualBonus<0 || annualBonus>1e12) error=s('error.negative');
  else if (a !== null && a < 0) error = s('error.negative');
  else if (h === null || h <= 0 || h > 168) error = s('error.hours');
  else if (d === null || d <= 0 || d > 7) error = s('error.days');
  else if (w === null || w <= 0 || w > 52) error = s('error.weeks');
  const r = a !== null && !error ? salary(a, period, h!, d!, w!, annualBonus!) : null;

  const t = tax.trim() === '' ? 0 : num(tax), dd = ded.trim() === '' ? 0 : num(ded), fx = fixed.trim() === '' ? 0 : num(fixed);
  let takeError = '';
  if (t === null || t < 0 || t > 100) takeError = s('error.tax');
  else if (dd === null || dd < 0 || dd > 100) takeError = s('error.deductions');
  else if (fx === null || fx < 0) takeError = s('error.fixed');
  else if (t + dd > 100) takeError = s('error.total');
  const th = r && !takeError ? takeHome(r.yearly, t!, dd!, fx!) : null;

  return (
    <>
      <div className="calc-grid">
        <Card title={s('payTitle')}>
          <div className="controls">
            <label className="field"><span>{s('forex.currency')}</span><select value={currency} onChange={event=>setCurrency(event.target.value)}><option value="">{s('loan.currencyDefault')}</option>{ACCOUNT_CURRENCIES.map(code=><option key={code}>{code}</option>)}</select></label>
            <Field label={s('everyday.bonus')} value={bonus} onChange={setBonus}/>
            <Field label={s('payAmount')} value={amount} onChange={setAmount} />
            <label className="field">
              <span>{s('per')}</span>
              <select value={period} onChange={(e) => setPeriod(e.target.value as Period)}>
                {PERIODS.map((p) => <option key={p.id} value={p.id}>{s(`period.${p.id}`)}</option>)}
              </select>
            </label>
            <Field label={s('hoursPerWeek')} value={hours} onChange={setHours} />
            <Field label={s('daysPerWeek')} value={days} onChange={setDays} />
            <Field label={s('weeksPerYear')} value={weeks} onChange={setWeeks} />
          </div>
          {error && <p className="error" role="status">{error}</p>}
        </Card>
        <Card title={s('everyPeriodTitle')}>
          {r ? (
            <dl className="result-list" aria-live="polite" aria-atomic="true">
              <div><dt>{s('hourly')}</dt><dd data-testid="sal-hourly">{formatMoney(r.hourly)}</dd></div>
              <div><dt>{s('daily')}</dt><dd data-testid="sal-daily">{formatMoney(r.daily)}</dd></div>
              <div><dt>{s('weekly')}</dt><dd data-testid="sal-weekly">{formatMoney(r.weekly)}</dd></div>
              <div><dt>{s('fortnightly')}</dt><dd data-testid="sal-fortnightly">{formatMoney(r.fortnightly)}</dd></div>
              <div><dt>{s('monthly')}</dt><dd data-testid="sal-monthly">{formatMoney(r.monthly)}</dd></div>
              <div><dt>{s('yearly')}</dt><dd data-testid="sal-yearly"><strong>{formatMoney(r.yearly)}</strong></dd></div>
            </dl>
          ) : (
            <p className="muted">{s('enterPay')}</p>
          )}
        </Card>
      </div>
      <div className="calc-grid">
        <Card title={s('takeHomeEstimateTitle')}>
          <p className="muted note">{s('takeHomeNote')}</p>
          <div className="controls">
            <Field label={s('taxRate')} hint={s('optional')} value={tax} onChange={setTax} />
            <Field label={s('otherDeductionsPct')} hint={s('otherDeductionsHint')} value={ded} onChange={setDed} />
            <Field label={s('fixedDeductions')} hint={s('optional')} value={fixed} onChange={setFixed} />
          </div>
          {takeError && <p className="error" role="status">{takeError}</p>}
        </Card>
        <Card title={s('takeHomeTitle')}>
          {th ? (
            <dl className="result-list" aria-live="polite" aria-atomic="true">
              <div><dt>{s('tax')}</dt><dd data-testid="take-tax">{formatMoney(th.tax)}</dd></div>
              <div><dt>{s('otherDeductions')}</dt><dd data-testid="take-deductions">{formatMoney(th.deductions)}</dd></div>
              <div><dt>{s('takeHomeYear')}</dt><dd data-testid="take-net"><strong>{formatMoney(th.net)}</strong></dd></div>
              <div><dt>{s('takeHomeMonth')}</dt><dd data-testid="take-monthly">{formatMoney(th.monthly)}</dd></div>
              <div><dt>{s('takeHomeWeek')}</dt><dd data-testid="take-weekly">{formatMoney(th.weekly)}</dd></div>
            </dl>
          ) : (
            <p className="muted">{s('enterPayFirst')}</p>
          )}
        </Card>
      </div>
    </>
  );
}
