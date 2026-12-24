'use client';

import { useState } from 'react';
import { stockPosition, type StockLot } from '@/lib/finance/growth';
import { ACCOUNT_CURRENCIES, formatAccountMoney } from '@/lib/finance/money';
import { useScreen } from '@/i18n/Screen';
import { Card, Field, num, numOrZero } from './CalcParts';

type LotInput = { shares: string; price: string; fee: string };

export function StockAverageCalculator() {
  const { s, locale } = useScreen();
  const [currency, setCurrency] = useState('USD');
  const [lots, setLots] = useState<LotInput[]>([{ shares: '100', price: '50', fee: '0' }, { shares: '50', price: '40', fee: '0' }]);
  const [current, setCurrent] = useState('');
  const [saleFee, setSaleFee] = useState('0');

  const filled = lots.filter(lot => lot.shares.trim() || lot.price.trim());
  const parsed = (filled.length ? filled : lots).map(lot => ({ shares: num(lot.shares), price: num(lot.price), fee: numOrZero(lot.fee) }));
  const valid = parsed.every((lot): lot is StockLot =>
    lot.shares !== null && lot.shares > 0 && lot.shares <= 1e9 &&
    lot.price !== null && lot.price >= 0 && lot.price <= 1e9 &&
    lot.fee !== null && lot.fee >= 0 && lot.fee <= 1e9);
  const currentPrice = current.trim() === '' ? null : num(current);
  const sellingFee = numOrZero(saleFee);
  const validPrice = current.trim() === '' || (currentPrice !== null && currentPrice >= 0 && currentPrice <= 1e9);
  const validFee = sellingFee !== null && sellingFee >= 0 && sellingFee <= 1e9;
  const raw = valid && validPrice && validFee ? stockPosition(parsed as StockLot[], sellingFee) : null;
  const position = raw && raw.cost <= 1e15 && raw.shares <= 1e12 && (currentPrice === null || raw.shares * currentPrice <= 1e15) ? raw : null;
  const marketValue = position && currentPrice !== null ? position.shares * currentPrice : null;
  const gain = position && marketValue !== null && sellingFee !== null ? marketValue - position.cost - sellingFee : null;
  const money = (value: number) => formatAccountMoney(value, locale, currency);
  const setLot = (i: number, k: keyof LotInput, value: string) => setLots(lots.map((lot, j) => j === i ? { ...lot, [k]: value } : lot));

  function download() {
    const lines = ['Purchase,Shares,Price per share,Purchase fee,Total cost,Currency', ...(parsed as StockLot[]).map((lot, index) =>
      [index + 1, lot.shares, lot.price.toFixed(8), lot.fee.toFixed(2), (lot.shares * lot.price + lot.fee).toFixed(2), currency].join(','))];
    const url = URL.createObjectURL(new Blob([lines.join('\n')], {type: 'text/csv;charset=utf-8'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'stock-purchases.csv';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <>
      <div className="calc-grid">
        <Card title={s('details')}>
          <label className="field"><span>{s('forex.currency')}</span>
            <select value={currency} onChange={event => setCurrency(event.target.value)}>
              {ACCOUNT_CURRENCIES.map(code => <option key={code}>{code}</option>)}
            </select>
          </label>
          {lots.map((lot, index) => (
            <fieldset className="checks stack-form" key={index}>
              <legend>{s('buy', { n: index + 1 })}</legend>
              <div className="controls">
                <Field label={s('shares')} value={lot.shares} onChange={x => setLot(index, 'shares', x)}/>
                <Field label={s('price')} value={lot.price} onChange={x => setLot(index, 'price', x)}/>
                <Field label={s('stock.fee')} value={lot.fee} onChange={x => setLot(index, 'fee', x)}/>
              </div>
              {lots.length > 1 && <button type="button" className="btn btn-quiet" onClick={() => setLots(lots.filter((_, j) => j !== index))}>{s('common.remove')}</button>}
            </fieldset>
          ))}
          <div className="actions">{lots.length < 50 && <button type="button" className="btn" onClick={() => setLots([...lots, {shares: '', price: '', fee: '0'}])}>{s('add')}</button>}</div>
          <div className="controls">
            <Field label={s('current')} value={current} onChange={setCurrent}/>
            <Field label={s('stock.saleFee')} value={saleFee} onChange={setSaleFee}/>
          </div>
          {(!valid || !validPrice || !validFee) && <p className="error" role="status">{s('error.values')}</p>}
          {raw && !position && <p className="error" role="status">{s('forex.limit')}</p>}
        </Card>
        <Card title={s('results')}>
          {position ? (
            <div role="status" aria-live="polite">
              <p className="calc-result">{s('avg')} <strong data-testid="gr-main">{money(position.average)}</strong></p>
              <dl className="result-list">
                <div><dt>{s('totalShares')}</dt><dd>{position.shares.toLocaleString(locale, {maximumFractionDigits: 8})}</dd></div>
                <div><dt>{s('totalCost')}</dt><dd>{money(position.cost)}</dd></div>
                <div><dt>{s('stock.purchaseFees')}</dt><dd>{money(position.purchaseFees)}</dd></div>
                <div><dt>{s('stock.breakEven')}</dt><dd data-testid="stock-break-even">{money(position.breakEven)}</dd></div>
                {marketValue !== null && gain !== null && <>
                  <div><dt>{s('value')}</dt><dd>{money(marketValue)}</dd></div>
                  <div><dt>{s('pl')}</dt><dd data-testid="stock-gain">{money(gain)}</dd></div>
                  {position.cost > 0 && <div><dt>{s('stock.return')}</dt><dd>{(gain / position.cost * 100).toLocaleString(locale, {maximumFractionDigits: 2})}%</dd></div>}
                </>}
              </dl>
              <p className="muted note">{s('stock.assumptions')}</p>
              <p className="muted note">{s('note')}</p>
            </div>
          ) : <p className="muted">{s('prompt')}</p>}
        </Card>
      </div>
      {position && <section className="schedule">
        <h2>{s('stock.schedule')}</h2>
        <div className="actions"><button type="button" className="btn" onClick={download}>{s('common.download')} CSV</button></div>
        <div className="table-wrap"><table>
          <thead><tr><th scope="col">#</th><th scope="col">{s('shares')}</th><th scope="col">{s('price')}</th><th scope="col">{s('stock.fee')}</th><th scope="col">{s('totalCost')}</th></tr></thead>
          <tbody>{(parsed as StockLot[]).map((lot, index) => <tr key={index}><th scope="row">{index + 1}</th><td>{lot.shares.toLocaleString(locale, {maximumFractionDigits: 8})}</td><td>{money(lot.price)}</td><td>{money(lot.fee)}</td><td>{money(lot.price * lot.shares + lot.fee)}</td></tr>)}</tbody>
        </table></div>
      </section>}
    </>
  );
}
