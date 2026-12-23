'use client';

import { useState } from 'react';
import { forexProjection } from '@/lib/finance/growth';
import { useScreen } from '@/i18n/Screen';
import { Card, Field, num } from './CalcParts';

const CURRENCIES = ['USD', 'EUR', 'GBP', 'PKR', 'INR', 'JPY', 'CAD', 'AUD', 'AED', 'SAR'];
const FREQUENCIES = [365, 252, 52, 12, 4, 1];

export function ForexCalculator() {
  const { s, locale } = useScreen();
  const [currency, setCurrency] = useState('USD');
  const [start, setStart] = useState('1000');
  const [rate, setRate] = useState('5');
  const [annual, setAnnual] = useState(false);
  const [frequency, setFrequency] = useState(12);
  const [periods, setPeriods] = useState('12');
  const [deposit, setDeposit] = useState('0');
  const [interval, setInterval] = useState('1');
  const [beginning, setBeginning] = useState(false);

  const frequencyLabels: Record<number, string> = {
    365: s('f.365'), 252: s('forex.tradingDays'), 52: s('forex.weekly'),
    12: s('f.12'), 4: s('f.4'), 1: s('f.1'),
  };
  const principal = num(start), gain = num(rate), count = num(periods);
  const contribution = num(deposit), every = num(interval);
  const valid = principal !== null && principal >= 0 && principal <= 1e12 &&
    gain !== null && gain >= -100 && gain <= 100 &&
    count !== null && Number.isInteger(count) && count >= 1 && count <= 36500 &&
    contribution !== null && contribution >= 0 && contribution <= 1e12 &&
    every !== null && Number.isInteger(every) && every >= 1 && every <= 36500;
  const periodReturn = gain === null ? 0 : annual ? Math.expm1(Math.log1p(gain / 100) / frequency) * 100 : gain;
  const projection = valid ? forexProjection(principal, periodReturn, count, contribution, every, beginning) : [];
  const last = projection.at(-1);
  const result = last && Number.isFinite(last.balance) && Number.isFinite(last.contributed) &&
    last.balance <= 1e15 ? last : null;
  const money = (value: number) => value.toLocaleString(locale, { style: 'currency', currency, minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const visible = projection.slice(0, 600);
  const chartRows = result ? projection.filter((row, index) =>
    index === 0 || index === projection.length - 1 || index % Math.ceil(projection.length / 6) === 0) : [];
  const chartMax = Math.max(1, ...chartRows.map(row => row.balance));

  function download() {
    if (!result) return;
    const lines = ['Period,Contribution,Gain,Total contributed,Balance,Currency', ...projection.map(row =>
      [row.period, row.contribution.toFixed(2), row.gain.toFixed(2), row.contributed.toFixed(2), row.balance.toFixed(2), currency].join(','))];
    const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'forex-projection.csv';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <>
      <div className="calc-grid">
        <Card title={s('details')}>
          <div className="controls">
            <label className="field"><span>{s('forex.currency')}</span>
              <select value={currency} onChange={event => setCurrency(event.target.value)}>
                {CURRENCIES.map(code => <option key={code}>{code}</option>)}
              </select>
            </label>
            <Field label={s('start')} value={start} onChange={setStart} />
            <label className="field"><span>{s('forex.rateBasis')}</span>
              <select value={annual ? 'annual' : 'period'} onChange={event => setAnnual(event.target.value === 'annual')}>
                <option value="period">{s('gain')}</option>
                <option value="annual">{s('forex.annualReturn')}</option>
              </select>
            </label>
            <Field label={annual ? s('forex.annualReturn') : s('gain')} value={rate} onChange={setRate} />
            <label className="field"><span>{s('forex.frequency')}</span>
              <select value={frequency} onChange={event => setFrequency(Number(event.target.value))}>
                {FREQUENCIES.map(value => <option key={value} value={value}>{frequencyLabels[value]}</option>)}
              </select>
            </label>
            <Field label={s('periods')} value={periods} onChange={setPeriods} />
            <Field label={s('forex.contribution')} value={deposit} onChange={setDeposit} />
            <Field label={s('forex.interval')} value={interval} onChange={setInterval} />
            <label className="field"><span>{s('forex.timing')}</span>
              <select value={beginning ? 'start' : 'end'} onChange={event => setBeginning(event.target.value === 'start')}>
                <option value="end">{s('forex.end')}</option>
                <option value="start">{s('forex.beginning')}</option>
              </select>
            </label>
          </div>
          {!valid && <p className="error" role="status">{s('error.values')}</p>}
          {valid && !result && <p className="error" role="status">{s('forex.limit')}</p>}
        </Card>
        <Card title={s('results')}>
          {result ? (
            <div role="status" aria-live="polite">
              <p className="calc-result">{s('finalBalance')} <strong data-testid="gr-main">{money(result.balance)}</strong></p>
              <dl className="result-list">
                <div><dt>{s('paidIn')}</dt><dd>{money(result.contributed)}</dd></div>
                <div><dt>{s('pl')}</dt><dd data-testid="gr-a">{money(result.balance - result.contributed)}</dd></div>
                <div><dt>{s('gain')}</dt><dd>{periodReturn.toLocaleString(locale, {maximumFractionDigits: 6})}%</dd></div>
              </dl>
              <p className="muted note">{s('forex.explanation')}</p>
              <p className="muted note">{s('risk')}</p>
              <p className="muted note">{s('note')}</p>
            </div>
          ) : <p className="muted">{s('prompt')}</p>}
        </Card>
      </div>
      {result && (
        <section className="schedule">
          <h2>{s('forex.schedule')}</h2>
          <div className="forex-chart" aria-label={s('bal')}>
            {chartRows.map(row => (
              <div key={row.period} className="forex-chart-row">
                <span>{s('period')} {row.period}</span>
                <progress aria-label={s('bal') + ' ' + row.period} value={row.balance} max={chartMax} />
                <strong>{money(row.balance)}</strong>
              </div>
            ))}
          </div>
          <div className="actions"><button type="button" className="btn" onClick={download}>{s('common.download')} CSV</button></div>
          {projection.length > visible.length && <p className="muted">{s('forex.rows', { count: visible.length, total: projection.length })}</p>}
          <div className="table-wrap">
            <table>
              <thead><tr>
                <th scope="col">{s('period')}</th><th scope="col">{s('forex.contribution')}</th>
                <th scope="col">{s('pl')}</th><th scope="col">{s('paidIn')}</th><th scope="col">{s('bal')}</th>
              </tr></thead>
              <tbody>{visible.map(row => <tr key={row.period}>
                <th scope="row">{row.period}</th><td>{money(row.contribution)}</td><td>{money(row.gain)}</td>
                <td>{money(row.contributed)}</td><td>{money(row.balance)}</td>
              </tr>)}</tbody>
            </table>
          </div>
        </section>
      )}
    </>
  );
}
