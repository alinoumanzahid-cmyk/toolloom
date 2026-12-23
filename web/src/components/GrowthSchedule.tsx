'use client';

import type { GrowthPeriod } from '@/lib/finance/growth';
import { useScreen } from '@/i18n/Screen';
import { formatAccountMoney } from '@/lib/finance/money';

export function GrowthSchedule({ rows, currency, filename, periodLabel, gainLabel, showPayouts = false, withdrawalOnly = false }: {
  rows: GrowthPeriod[];
  currency: string;
  filename: string;
  periodLabel: string;
  gainLabel: string;
  showPayouts?: boolean;
  withdrawalOnly?: boolean;
}) {
  const { s, locale } = useScreen();
  if (!rows.length) return null;
  const money = (value: number) => formatAccountMoney(value, locale, currency);
  const visible = rows.slice(0, 600);
  const chartRows = rows.filter((row, index) =>
    index === 0 || index === rows.length - 1 || index % Math.ceil(rows.length / 6) === 0);
  const chartMax = Math.max(1, ...chartRows.map(row => row.balance));

  function download() {
    const columns = ['Period', 'Contribution', 'Gain', 'Total contributed', 'Balance', 'Currency'];
    if (showPayouts) columns.push('Payout', 'Total payouts');
    const lines = [columns.join(','), ...rows.map(row => {
      const values = [row.period, row.contribution.toFixed(2), row.gain.toFixed(2), row.contributed.toFixed(2), row.balance.toFixed(2), currency];
      if (showPayouts) values.push(row.payout.toFixed(2), row.paidOut.toFixed(2));
      return values.join(',');
    })];
    const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <section className="schedule">
      <h2>{s('forex.schedule')}</h2>
      <div className="growth-chart" aria-label={s('bal')}>
        {chartRows.map(row => (
          <div key={row.period} className="growth-chart-row">
            <span>{periodLabel} {row.period}</span>
            <progress aria-label={s('bal') + ' ' + row.period} value={row.balance} max={chartMax} />
            <strong>{money(row.balance)}</strong>
          </div>
        ))}
      </div>
      <div className="actions"><button type="button" className="btn" onClick={download}>{s('common.download')} CSV</button></div>
      {rows.length > visible.length && <p className="muted">{s('forex.rows', { count: visible.length, total: rows.length })}</p>}
      <div className="table-wrap">
        <table>
          <thead><tr>
            <th scope="col">{periodLabel}</th>{!withdrawalOnly && <th scope="col">{s('forex.contribution')}</th>}
            <th scope="col">{gainLabel}</th>{showPayouts && <th scope="col">{s('daily.payout')}</th>}{!withdrawalOnly && <th scope="col">{s('paidIn')}</th>}<th scope="col">{s('bal')}</th>
          </tr></thead>
          <tbody>{visible.map(row => <tr key={row.period}>
            <th scope="row">{row.period}</th>{!withdrawalOnly && <td>{money(row.contribution)}</td>}<td>{money(row.gain)}</td>
            {showPayouts && <td>{money(row.payout)}</td>}{!withdrawalOnly && <td>{money(row.contributed)}</td>}<td>{money(row.balance)}</td>
          </tr>)}</tbody>
        </table>
      </div>
    </section>
  );
}
