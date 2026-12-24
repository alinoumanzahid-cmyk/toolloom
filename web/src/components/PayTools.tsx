'use client';

import { useState } from 'react';
import { useScreen } from '@/i18n/Screen';
import { downloadCsv } from '@/lib/csv';
import { ACCOUNT_CURRENCIES, formatAccountMoney } from '@/lib/finance/money';
import * as pay from '@/lib/finance/pay';
import { Card, Field, num, numOrZero } from './CalcParts';

function useCurrency() {
  const { s, locale } = useScreen();
  const [currency, setCurrency] = useState('USD');
  const money = (value: number) => formatAccountMoney(value, locale, currency);
  const select = (
    <label className="field"><span>{s('currency')}</span>
      <select value={currency} onChange={(e) => setCurrency(e.target.value)}>{ACCOUNT_CURRENCIES.map((code) => <option key={code}>{code}</option>)}</select>
    </label>
  );
  const percent = (value: number) => value.toLocaleString(locale, { maximumFractionDigits: 2 }) + '%';
  return { money, select, percent };
}

const within = (v: number | null, max = 1e12): v is number => v !== null && v >= 0 && v <= max;
const above = (v: number | null, max: number): v is number => within(v, max) && v > 0;

/** Result rows: [id, label, value]. The first row is the headline figure. */
type Rows = [string, string, string][] | null;

function Results({ rows, file }: { rows: Rows; file: string }) {
  const { s } = useScreen();
  return (
    <Card title={s('results')}>
      {rows ? (
        <>
          <dl className="result-list" aria-live="polite" aria-atomic="true">
            {rows.map(([id, label, value], i) => <div key={id}><dt>{label}</dt><dd data-testid={'pay-' + id}>{i === 0 ? <strong>{value}</strong> : value}</dd></div>)}
          </dl>
          <div className="actions"><button type="button" className="btn" onClick={() => downloadCsv(file, rows.map(([, label, value]) => [label, value]))}>{s('common.download')} CSV</button></div>
          <p className="muted note">{s('note')}</p>
        </>
      ) : <p className="error" role="status">{s('error.values')}</p>}
    </Card>
  );
}

function usePeriodRows(money: (n: number) => string) {
  const { s } = useScreen();
  return (r: pay.PayPeriods): [string, string, string][] => [
    ['yearly', s('yearly'), money(r.yearly)], ['monthly', s('monthly'), money(r.monthly)], ['semi', s('semiMonthly'), money(r.semiMonthly)],
    ['biweekly', s('biweekly'), money(r.biweekly)], ['weekly', s('weekly'), money(r.weekly)], ['daily', s('daily'), money(r.daily)],
  ];
}

export function HourlyToSalaryCalculator() {
  const { s } = useScreen();
  const { money, select } = useCurrency();
  const periodRows = usePeriodRows(money);
  const [rate, setRate] = useState('20');
  const [hours, setHours] = useState('40');
  const [days, setDays] = useState('5');
  const [weeks, setWeeks] = useState('52');
  const [extra, setExtra] = useState('');
  const r = num(rate), h = num(hours), d = num(days), w = num(weeks), o = numOrZero(extra);
  const ok = within(r) && above(h, 168) && above(d, 7) && above(w, 52) && within(o, 168 - (h ?? 0));
  return (
    <div className="calc-grid">
      <Card title={s('details')}>
        <div className="controls">
          {select}
          <Field label={s('hourlyRate')} value={rate} onChange={setRate} />
          <Field label={s('hoursPerWeek')} value={hours} onChange={setHours} />
          <Field label={s('daysPerWeek')} value={days} onChange={setDays} />
          <Field label={s('weeksPerYear')} value={weeks} onChange={setWeeks} />
          <Field label={s('overtimeHoursWeek')} hint={s('optional')} value={extra} onChange={setExtra} />
        </div>
      </Card>
      <Results file="hourly-to-salary.csv" rows={ok ? periodRows(pay.hourlyToSalary(r!, h!, w!, d!, o!)) : null} />
    </div>
  );
}

export function SalaryToHourlyCalculator() {
  const { s } = useScreen();
  const { money, select } = useCurrency();
  const periodRows = usePeriodRows(money);
  const [salary, setSalary] = useState('52000');
  const [per, setPer] = useState<'year' | 'month'>('year');
  const [hours, setHours] = useState('40');
  const [days, setDays] = useState('5');
  const [weeks, setWeeks] = useState('52');
  const [off, setOff] = useState('');
  const a = num(salary), h = num(hours), d = num(days), w = num(weeks), o = numOrZero(off);
  const ok = within(a) && above(h, 168) && above(d, 7) && above(w, 52) && within(o, 365);
  const r = ok ? pay.salaryToHourly(per === 'year' ? a! : a! * 12, h!, w!, d!, o!) : null;
  return (
    <div className="calc-grid">
      <Card title={s('details')}>
        <div className="controls">
          {select}
          <Field label={s('salaryAmount')} value={salary} onChange={setSalary} />
          <label className="field"><span>{s('salaryPer')}</span>
            <select value={per} onChange={(e) => setPer(e.target.value as 'year' | 'month')}><option value="year">{s('perYearOption')}</option><option value="month">{s('perMonthOption')}</option></select>
          </label>
          <Field label={s('hoursPerWeek')} value={hours} onChange={setHours} />
          <Field label={s('daysPerWeek')} value={days} onChange={setDays} />
          <Field label={s('weeksPerYear')} value={weeks} onChange={setWeeks} />
          <Field label={s('daysOff')} hint={s('optional')} value={off} onChange={setOff} />
        </div>
      </Card>
      <Results file="salary-to-hourly.csv" rows={r ? [
        ['hourly', s('hourlyPay'), money(r.hourly)],
        ...(o! > 0 && r.worked !== null ? [['worked', s('workedHourly'), money(r.worked)] as [string, string, string]] : []),
        ...periodRows(r),
      ] : null} />
    </div>
  );
}

export function OvertimeCalculator() {
  const { s } = useScreen();
  const { money, select } = useCurrency();
  const [rate, setRate] = useState('20');
  const [hours, setHours] = useState('40');
  const [extra, setExtra] = useState('5');
  const [times, setTimes] = useState('1.5');
  const [double, setDouble] = useState('');
  const r = num(rate), h = num(hours), o = numOrZero(extra), m = num(times), x = numOrZero(double);
  const ok = within(r) && within(h, 168) && within(o, 168) && above(m, 10) && within(x, 168) && h! + o! + x! <= 168;
  const out = ok ? pay.overtime(r!, h!, o!, m!, x!) : null;
  return (
    <div className="calc-grid">
      <Card title={s('details')}>
        <div className="controls">
          {select}
          <Field label={s('hourlyRate')} value={rate} onChange={setRate} />
          <Field label={s('regularHours')} value={hours} onChange={setHours} />
          <Field label={s('overtimeHours')} value={extra} onChange={setExtra} />
          <Field label={s('multiplier')} value={times} onChange={setTimes} />
          <Field label={s('doubleHours')} hint={s('optional')} value={double} onChange={setDouble} />
        </div>
      </Card>
      <Results file="overtime.csv" rows={out ? [
        ['total', s('weekTotal'), money(out.total)], ['regular', s('regularPay'), money(out.regular)], ['rate', s('overtimeRate'), money(out.overtimeRate)],
        ['overtime', s('overtimePay'), money(out.overtimePay)], ...(x! > 0 ? [['double', s('doublePay'), money(out.doublePay)] as [string, string, string]] : []),
        ['year', s('yearSameWeek'), money(out.total * 52)],
      ] : null} />
    </div>
  );
}

export function TimeAndAHalfCalculator() {
  const { s } = useScreen();
  const { money, select } = useCurrency();
  const [rate, setRate] = useState('18');
  const [hours, setHours] = useState('8');
  const r = num(rate), h = numOrZero(hours);
  const out = within(r) && within(h, 1000) ? pay.timeAndAHalf(r, h) : null;
  return (
    <div className="calc-grid">
      <Card title={s('details')}>
        <div className="controls">
          {select}
          <Field label={s('hourlyRate')} value={rate} onChange={setRate} />
          <Field label={s('hoursAtHalf')} value={hours} onChange={setHours} />
        </div>
      </Card>
      <Results file="time-and-a-half.csv" rows={out ? [
        ['half', s('halfRate'), money(out.half)], ['pay', s('halfPay'), money(out.pay)], ['extra', s('extraPay'), money(out.extra)], ['double', s('doubleRate'), money(out.double)],
      ] : null} />
    </div>
  );
}

export function PayRaiseCalculator() {
  const { s } = useScreen();
  const { money, select, percent } = useCurrency();
  const [current, setCurrent] = useState('50000');
  const [per, setPer] = useState<'hour' | 'week' | 'biweekly' | 'month' | 'year'>('year');
  const [by, setBy] = useState<pay.RaiseBy>('percent');
  const [value, setValue] = useState('5');
  const [hours, setHours] = useState('40');
  const [inflation, setInflation] = useState('');
  const c = num(current), v = num(value), h = num(hours), inf = numOrZero(inflation);
  const ok = above(c, 1e12) && within(v) && above(h, 168) && within(inf, 100);
  const out = ok ? pay.payRaise(c!, v!, by, inf!) : null;
  const perYear = { hour: (h ?? 0) * 52, week: 52, biweekly: 26, month: 12, year: 1 }[per];
  const valueLabel = { percent: s('raisePercent'), amount: s('raiseAmount'), newPay: s('newPayValue') }[by];
  return (
    <div className="calc-grid">
      <Card title={s('details')}>
        <div className="controls">
          {select}
          <Field label={s('currentPay')} value={current} onChange={setCurrent} />
          <label className="field"><span>{s('payPer')}</span>
            <select value={per} onChange={(e) => setPer(e.target.value as typeof per)}>
              <option value="hour">{s('per.hour')}</option><option value="week">{s('per.week')}</option><option value="biweekly">{s('per.biweekly')}</option>
              <option value="month">{s('perMonthOption')}</option><option value="year">{s('perYearOption')}</option>
            </select>
          </label>
          <label className="field"><span>{s('raiseAs')}</span>
            <select value={by} onChange={(e) => setBy(e.target.value as pay.RaiseBy)}>
              <option value="percent">{s('by.percent')}</option><option value="amount">{s('by.amount')}</option><option value="newPay">{s('by.newPay')}</option>
            </select>
          </label>
          <Field label={valueLabel} value={value} onChange={setValue} />
          {per === 'hour' && <Field label={s('hoursPerWeek')} value={hours} onChange={setHours} />}
          <Field label={s('inflation')} hint={s('optional')} value={inflation} onChange={setInflation} />
        </div>
      </Card>
      <Results file="pay-raise.csv" rows={out ? [
        ['next', s('newPayResult'), money(out.next)], ['increase', s('increase'), money(out.increase)], ['percent', s('percentChange'), percent(out.percent)],
        ['yearly', s('yearlyDifference'), money(out.increase * perYear)], ['monthly', s('monthlyDifference'), money((out.increase * perYear) / 12)],
        ...(inf! > 0 ? [['real', s('realChange'), percent(out.real)] as [string, string, string]] : []),
      ] : null} />
    </div>
  );
}
