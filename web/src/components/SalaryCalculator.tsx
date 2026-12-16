'use client';

import { useState } from 'react';
import { formatMoney } from '@/lib/finance/money';
import { PERIODS, salary, takeHome, type Period } from '@/lib/finance/salary';
import { Card, Field, num } from './CalcParts';

export function SalaryCalculator() {
  const [amount, setAmount] = useState('52000');
  const [period, setPeriod] = useState<Period>('year');
  const [hours, setHours] = useState('40');
  const [days, setDays] = useState('5');
  const [weeks, setWeeks] = useState('52');
  const [tax, setTax] = useState('');
  const [ded, setDed] = useState('');
  const [fixed, setFixed] = useState('');

  const a = num(amount), h = num(hours), d = num(days), w = num(weeks);
  let error = '';
  if (a !== null && a < 0) error = 'Pay cannot be negative.';
  else if (h === null || h <= 0 || h > 168) error = 'Hours per week must be above 0 and no more than 168.';
  else if (d === null || d <= 0 || d > 7) error = 'Days per week must be above 0 and no more than 7.';
  else if (w === null || w <= 0 || w > 52) error = 'Weeks per year must be above 0 and no more than 52.';
  const r = a !== null && !error ? salary(a, period, h!, d!, w!) : null;

  const t = tax.trim() === '' ? 0 : num(tax), dd = ded.trim() === '' ? 0 : num(ded), fx = fixed.trim() === '' ? 0 : num(fixed);
  let takeError = '';
  if (t === null || t < 0 || t > 100) takeError = 'The tax rate must be between 0 and 100.';
  else if (dd === null || dd < 0 || dd > 100) takeError = 'Other deductions must be between 0 and 100 percent.';
  else if (fx === null || fx < 0) takeError = 'The fixed yearly deduction cannot be negative.';
  else if (t + dd > 100) takeError = 'Tax and deductions together cannot be more than 100 percent.';
  const th = r && !takeError ? takeHome(r.yearly, t!, dd!, fx!) : null;

  return (
    <>
      <div className="calc-grid">
        <Card title="Your pay">
          <div className="controls">
            <Field label="Pay amount" value={amount} onChange={setAmount} />
            <label className="field">
              <span>Per</span>
              <select value={period} onChange={(e) => setPeriod(e.target.value as Period)}>
                {PERIODS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
              </select>
            </label>
            <Field label="Hours per week" value={hours} onChange={setHours} />
            <Field label="Days per week" value={days} onChange={setDays} />
            <Field label="Weeks per year" value={weeks} onChange={setWeeks} />
          </div>
          {error && <p className="error" role="status">{error}</p>}
        </Card>
        <Card title="Pay for every period">
          {r ? (
            <dl className="result-list" role="status" aria-live="polite">
              <div><dt>Hourly</dt><dd data-testid="sal-hourly">{formatMoney(r.hourly)}</dd></div>
              <div><dt>Daily</dt><dd data-testid="sal-daily">{formatMoney(r.daily)}</dd></div>
              <div><dt>Weekly</dt><dd data-testid="sal-weekly">{formatMoney(r.weekly)}</dd></div>
              <div><dt>Fortnightly</dt><dd data-testid="sal-fortnightly">{formatMoney(r.fortnightly)}</dd></div>
              <div><dt>Monthly</dt><dd data-testid="sal-monthly">{formatMoney(r.monthly)}</dd></div>
              <div><dt>Yearly</dt><dd data-testid="sal-yearly"><strong>{formatMoney(r.yearly)}</strong></dd></div>
            </dl>
          ) : (
            <p className="muted">Enter your pay.</p>
          )}
        </Card>
      </div>
      <div className="calc-grid">
        <Card title="Take-home estimate">
          <p className="muted note">Uses one flat tax rate that you enter, applied to the yearly pay above. Real tax depends on your country, bands and allowances.</p>
          <div className="controls">
            <Field label="Tax rate (%)" hint="optional" value={tax} onChange={setTax} />
            <Field label="Other deductions (%)" hint="pension, insurance" value={ded} onChange={setDed} />
            <Field label="Fixed deductions per year" hint="optional" value={fixed} onChange={setFixed} />
          </div>
          {takeError && <p className="error" role="status">{takeError}</p>}
        </Card>
        <Card title="Your take-home pay">
          {th ? (
            <dl className="result-list" role="status" aria-live="polite">
              <div><dt>Tax</dt><dd data-testid="take-tax">{formatMoney(th.tax)}</dd></div>
              <div><dt>Other deductions</dt><dd data-testid="take-deductions">{formatMoney(th.deductions)}</dd></div>
              <div><dt>Take-home per year</dt><dd data-testid="take-net"><strong>{formatMoney(th.net)}</strong></dd></div>
              <div><dt>Take-home per month</dt><dd data-testid="take-monthly">{formatMoney(th.monthly)}</dd></div>
              <div><dt>Take-home per week</dt><dd data-testid="take-weekly">{formatMoney(th.weekly)}</dd></div>
            </dl>
          ) : (
            <p className="muted">Enter your pay first.</p>
          )}
        </Card>
      </div>
    </>
  );
}
