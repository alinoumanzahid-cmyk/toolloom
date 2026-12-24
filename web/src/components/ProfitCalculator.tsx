'use client';

import { useState } from 'react';
import { ACCOUNT_CURRENCIES, formatAccountMoney, formatMoney as plainMoney } from '@/lib/finance/money';
import { priceFromMarkup, priceFromMargin, profit } from '@/lib/finance/profit';
import { Card, Field, num } from './CalcParts';
import { useScreen } from '@/i18n/Screen';

const pct = (x: number) => x.toLocaleString('en-US', { maximumFractionDigits: 2 });

export function ProfitCalculator() {
  const { s,locale } = useScreen();
  const [currency,setCurrency] = useState('');
  const formatMoney = (value:number) => currency ? formatAccountMoney(value,locale,currency) : plainMoney(value);
  const [cost, setCost] = useState('60');
  const [quantity,setQuantity] = useState('1');
  const [price, setPrice] = useState('100');
  const [cost2, setCost2] = useState('');
  const [target, setTarget] = useState('');
  const [mode, setMode] = useState<'margin' | 'markup'>('margin');

  const c = num(cost), p = num(price), qty = num(quantity);
  let err1 = '';
  if (qty===null || !Number.isInteger(qty) || qty<1 || qty>1e6) err1 = s('merchant.quantityError');
  else if ((c !== null && c < 0) || (p !== null && p < 0)) err1 = s('error.negative');
  const r1 = c !== null && p !== null && !err1 ? profit(c, p) : null;

  const c2 = num(cost2), t = num(target);
  let err2 = '';
  if (c2 !== null && c2 < 0) err2 = s('error.costNegative');
  else if (t !== null && mode === 'margin' && (t < 0 || t >= 100)) err2 = s('error.marginRange');
  else if (t !== null && mode === 'markup' && t < 0) err2 = s('error.markupNegative');
  const r2 = c2 !== null && t !== null && !err2 ? (mode === 'margin' ? priceFromMargin(c2, t) : priceFromMarkup(c2, t)) : null;

  return (
    <div className="calc-grid">
      <Card title={s('card.profit')}>
        <div className="controls">
          <label className="field"><span>{s('forex.currency')}</span><select value={currency} onChange={event=>setCurrency(event.target.value)}><option value="">{s('loan.currencyDefault')}</option>{ACCOUNT_CURRENCIES.map(code=><option key={code}>{code}</option>)}</select></label>
          <Field label={s('cost')} value={cost} onChange={setCost} />
          <Field label={s('sellingPrice')} value={price} onChange={setPrice} />
          <Field label={s('merchant.quantity')} value={quantity} onChange={setQuantity}/>
        </div>
        {err1 ? (
          <p className="error" role="status">{err1}</p>
        ) : r1 ? (
          <dl className="result-list" aria-live="polite" aria-atomic="true">
            <div><dt>{s('profit')}</dt><dd data-testid="pf-profit">{formatMoney(r1.profit)}</dd></div>
            <div><dt>{s('merchant.expectedProfit')}</dt><dd>{formatMoney(r1.profit*(qty??1))}</dd></div>
            <div><dt>{s('profitMargin')}</dt><dd data-testid="pf-margin">{r1.margin === null ? s('notDefined') : `${pct(r1.margin)}%`}</dd></div>
            <div><dt>{s('markup')}</dt><dd data-testid="pf-markup">{r1.markup === null ? s('notDefined') : `${pct(r1.markup)}%`}</dd></div>
          </dl>
        ) : (
          <p className="muted">{s('hint.costPrice')}</p>
        )}
      </Card>
      <Card title={s('card.target')}>
        <div className="controls">
          <Field label={s('cost')} value={cost2} onChange={setCost2} />
          <label className="field">
            <span>{s('targetBasedOn')}</span>
            <select value={mode} onChange={(e) => setMode(e.target.value as 'margin' | 'markup')}>
              <option value="margin">{s('profitMargin')}</option>
              <option value="markup">{s('markup')}</option>
            </select>
          </label>
          <Field label={mode === 'margin' ? s('targetMargin') : s('targetMarkup')} value={target} onChange={setTarget} />
        </div>
        {err2 ? (
          <p className="error" role="status">{err2}</p>
        ) : r2 ? (
          <dl className="result-list" aria-live="polite" aria-atomic="true">
            <div><dt>{s('sellingPrice')}</dt><dd data-testid="pt-price"><strong>{formatMoney(r2.price)}</strong></dd></div>
            <div><dt>{s('profit')}</dt><dd data-testid="pt-profit">{formatMoney(r2.profit)}</dd></div>
          </dl>
        ) : (
          <p className="muted">{s('hint.costTarget')}</p>
        )}
      </Card>
    </div>
  );
}
