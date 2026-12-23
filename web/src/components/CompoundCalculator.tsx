'use client';

import { useState } from 'react';
import { apy, depositProjection } from '@/lib/finance/growth';
import { ACCOUNT_CURRENCIES, formatAccountMoney } from '@/lib/finance/money';
import { useScreen } from '@/i18n/Screen';
import { Card, Field, num } from './CalcParts';
import { GrowthSchedule } from './GrowthSchedule';

const FREQ = [365, 52, 12, 4, 2, 1];

export function CompoundCalculator() {
  const { s, locale } = useScreen();
  const freqLabel: Record<number, string> = { 365: s('f.365'), 52: s('forex.weekly'), 12: s('freq.12'), 4: s('freq.4'), 2: s('freq.2'), 1: s('freq.1') };
  const [currency, setCurrency] = useState('USD');
  const [principal, setPrincipal] = useState('1000');
  const [rate, setRate] = useState('5');
  const [years, setYears] = useState('10');
  const [months, setMonths] = useState('0');
  const [perYear, setPerYear] = useState(12);
  const [monthly, setMonthly] = useState('');
  const [fromApy, setFromApy] = useState(false);
  const [beginning, setBeginning] = useState(false);
  const [interval, setInterval] = useState(1);
  const [expanded, setExpanded] = useState(false);
  const p = num(principal), r = num(rate), y = num(years), extraMonths = num(months), m = monthly.trim() === '' ? 0 : num(monthly);
  const count = Math.round((y ?? 0) * 12) + (extraMonths ?? 0);
  let error = '';
  if (p !== null && (p < 0 || p > 1e12)) error = s('error.principalNegative');
  else if (r !== null && (r < 0 || r > 100)) error = s('error.rateRange');
  else if (y !== null && (y < 0 || count <= 0 || count > 1200) || extraMonths !== null && (!Number.isInteger(extraMonths) || extraMonths < 0 || extraMonths > 11)) error = s('error.yearsRange');
  else if (m !== null && (m < 0 || m > 1e12)) error = s('error.monthlyNegative');
  else if (m === null) error = s('error.monthlyNaN');
  const annualYield = r === null ? 0 : fromApy ? r : apy(r, perYear);
  const rows = !error && p !== null && r !== null && y !== null && extraMonths !== null && m !== null
    ? depositProjection(p, annualYield, count, m, interval, beginning) : [];
  const last = rows.at(-1);
  const res = last && Number.isFinite(last.balance) && Math.max(last.balance, last.contributed) <= 1e15 ? last : null;
  if (last && !res) error = s('forex.limit');
  const money = (value: number) => formatAccountMoney(value, locale, currency);

  return (
    <>
      <div className="calc-grid">
        <Card title={s('card.savings')}>
          <div className="controls">
            <label className="field"><span>{s('forex.currency')}</span>
              <select value={currency} onChange={event => setCurrency(event.target.value)}>
                {ACCOUNT_CURRENCIES.map(code => <option key={code}>{code}</option>)}
              </select>
            </label>
            <Field label={s('field.principal')} value={principal} onChange={setPrincipal}/>
            <label className="field"><span>{s('forex.rateBasis')}</span>
              <select value={fromApy ? 'apy' : 'apr'} onChange={event => setFromApy(event.target.value === 'apy')}>
                <option value="apr">{s('deposit.apr')}</option><option value="apy">{s('mmaApy')}</option>
              </select>
            </label>
            <Field label={fromApy ? s('mmaApy') : s('field.rate')} value={rate} onChange={setRate}/>
            <Field label={s('field.years')} value={years} onChange={setYears}/>
            <Field label={s('deposit.months')} value={months} onChange={setMonths}/>
            <Field label={interval === 1 ? s('field.monthly') : s('forex.contribution')} hint={s('field.monthlyHint')} value={monthly} onChange={setMonthly}/>
            <label className="field"><span>{s('deposit.frequency')}</span>
              <select value={interval} onChange={event => setInterval(Number(event.target.value))}>
                <option value={1}>{s('freq.12')}</option><option value={3}>{s('freq.4')}</option>
                <option value={6}>{s('freq.2')}</option><option value={12}>{s('freq.1')}</option>
              </select>
            </label>
            <label className="field"><span>{s('forex.timing')}</span>
              <select value={beginning ? 'start' : 'end'} onChange={event => setBeginning(event.target.value === 'start')}>
                <option value="end">{s('forex.end')}</option><option value="start">{s('forex.beginning')}</option>
              </select>
            </label>
            <label className="field"><span>{s('field.frequency')}</span>
              <select value={perYear} onChange={(e) => setPerYear(Number(e.target.value))}>
                {FREQ.map(n => <option key={n} value={n}>{freqLabel[n]}</option>)}
              </select>
            </label>
          </div>
          {error && <p role="status" className="error">{error}</p>}
        </Card>
        <Card title={s('card.balance')}>
          {res ? (
            <>
              <dl className="result-list" role="status" aria-live="polite">
                <div><dt>{s('result.final')}</dt><dd data-testid="ci-final"><strong>{money(res.balance)}</strong></dd></div>
                <div><dt>{s('result.contributed')}</dt><dd data-testid="ci-contributed">{money(res.contributed)}</dd></div>
                <div><dt>{s('result.interest')}</dt><dd data-testid="ci-interest">{money(res.balance - res.contributed)}</dd></div>
                <div><dt>{s('apy')}</dt><dd>{annualYield.toLocaleString(locale,{minimumFractionDigits:2,maximumFractionDigits:2})}%</dd></div>
              </dl>
              <p className="muted note">{s('deposit.assumptions')}</p>
            </>
          ) : <p className="muted">{s('result.empty')}</p>}
        </Card>
      </div>
      {res && (
        <>
          <section className="schedule" aria-label={s('schedule.label')}>
            <details>
              <summary>{s('schedule.summary')}</summary>
              <div className="table-wrap"><table>
                <thead><tr><th scope="col">{s('schedule.year')}</th><th scope="col">{s('schedule.balance')}</th></tr></thead>
                <tbody>{rows.filter((row,index) => row.period % 12 === 0 || index === rows.length - 1).map(row =>
                  <tr key={row.period}><th scope="row">{(row.period / 12).toLocaleString(locale,{maximumFractionDigits:2})}</th><td>{money(row.balance)}</td></tr>)}</tbody>
              </table></div>
            </details>
          </section>
          <button type="button" className="btn" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>{s('forex.schedule')}</button>
          {expanded && <GrowthSchedule rows={rows} currency={currency} filename="compound-interest-projection.csv" periodLabel={s('deposit.month')} gainLabel={s('result.interest')}/>}
        </>
      )}
    </>
  );
}
