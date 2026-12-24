'use client';

import { useState } from 'react';
import { downloadCsv } from '@/lib/csv';
import { csvHeadings } from '@/lib/csv-headings';
import { yearlyRows, type GrowthPeriod } from '@/lib/finance/growth';
import { formatAccountMoney } from '@/lib/finance/money';
import { useScreen } from '@/i18n/Screen';

/** A chart of money put in against interest, and a table by year or month. */
export function SavingsBreakdown({ rows, currency }: { rows: GrowthPeriod[]; currency: string }) {
  const { s, locale } = useScreen();
  const [monthly, setMonthly] = useState(false);
  const money = (value: number) => formatAccountMoney(value, locale, currency);
  const years = yearlyRows(rows);
  const shown = monthly ? rows : years;
  const visible = shown.slice(0, 600);
  const withdrawals = rows[rows.length - 1].paidOut > 0;
  const every = Math.ceil(years.length / 20);
  const bars = years.filter((_, i) => (i + 1) % every === 0 || i === years.length - 1);
  const max = Math.max(1, ...bars.map((row) => row.balance));
  const periodLabel = monthly ? s('deposit.month') : s('schedule.year');

  function download() {
    downloadCsv('compound-interest-projection.csv', [
      csvHeadings(locale, monthly ? 'month' : 'year', 'contribution', 'payout', 'gain', 'totalContributed', 'balance', 'currency'),
      ...shown.map((row) => [row.period, row.contribution.toFixed(2), row.payout.toFixed(2), row.gain.toFixed(2), row.contributed.toFixed(2), row.balance.toFixed(2), currency]),
    ]);
  }

  return (
    <section className="schedule">
      <h2>{s('chartTitle')}</h2>
      <p className="savings-key"><span className="key-in">{s('chartIn')}</span><span className="key-gain">{s('result.interest')}</span></p>
      <div className="savings-chart">
        {bars.map((row) => {
          const putIn = Math.max(0, Math.min(row.balance, row.contributed - row.paidOut));
          return (
            <div key={row.period} className="savings-bar">
              <span>{s('schedule.year')} {row.period}</span>
              <span className="savings-track" aria-hidden="true">
                <span className="bar-in" style={{ width: `${(putIn / max) * 100}%` }} />
                <span className="bar-gain" style={{ width: `${((row.balance - putIn) / max) * 100}%` }} />
              </span>
              <strong>{money(row.balance)}</strong>
            </div>
          );
        })}
      </div>
      <h2>{s('forex.schedule')}</h2>
      <div className="actions">
        <label className="field"><span>{s('view')}</span>
          <select value={monthly ? 'month' : 'year'} onChange={(e) => setMonthly(e.target.value === 'month')}>
            <option value="year">{s('view.year')}</option><option value="month">{s('view.month')}</option>
          </select>
        </label>
        <button type="button" className="btn" onClick={download}>{s('common.download')} CSV</button>
      </div>
      {shown.length > visible.length && <p className="muted">{s('forex.rows', { count: visible.length, total: shown.length })}</p>}
      <div className="table-wrap">
        <table data-testid="ci-table">
          <thead><tr>
            <th scope="col">{periodLabel}</th><th scope="col">{s('deposits')}</th>{withdrawals && <th scope="col">{s('withdrawals')}</th>}
            <th scope="col">{s('result.interest')}</th><th scope="col">{s('bal')}</th>
          </tr></thead>
          <tbody>{visible.map((row) => (
            <tr key={row.period}>
              <th scope="row">{row.period}</th><td>{money(row.contribution)}</td>{withdrawals && <td>{money(row.payout)}</td>}<td>{money(row.gain)}</td><td>{money(row.balance)}</td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </section>
  );
}
