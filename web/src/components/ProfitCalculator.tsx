'use client';

import { useState } from 'react';
import { formatMoney } from '@/lib/finance/money';
import { priceFromMarkup, priceFromMargin, profit } from '@/lib/finance/profit';
import { Card, Field, num } from './CalcParts';

const pct = (x: number) => x.toLocaleString('en-US', { maximumFractionDigits: 2 });

export function ProfitCalculator() {
  const [cost, setCost] = useState('60');
  const [price, setPrice] = useState('100');
  const [cost2, setCost2] = useState('');
  const [target, setTarget] = useState('');
  const [mode, setMode] = useState<'margin' | 'markup'>('margin');

  const c = num(cost), p = num(price);
  let err1 = '';
  if ((c !== null && c < 0) || (p !== null && p < 0)) err1 = 'Cost and price cannot be negative.';
  const r1 = c !== null && p !== null && !err1 ? profit(c, p) : null;

  const c2 = num(cost2), t = num(target);
  let err2 = '';
  if (c2 !== null && c2 < 0) err2 = 'The cost cannot be negative.';
  else if (t !== null && mode === 'margin' && (t < 0 || t >= 100)) err2 = 'The margin must be at least 0 and below 100%.';
  else if (t !== null && mode === 'markup' && t < 0) err2 = 'The markup cannot be negative.';
  const r2 = c2 !== null && t !== null && !err2 ? (mode === 'margin' ? priceFromMargin(c2, t) : priceFromMarkup(c2, t)) : null;

  return (
    <div className="calc-grid">
      <Card title="Profit from cost and price">
        <div className="controls">
          <Field label="Cost" value={cost} onChange={setCost} />
          <Field label="Selling price" value={price} onChange={setPrice} />
        </div>
        {err1 ? (
          <p className="error" role="status">{err1}</p>
        ) : r1 ? (
          <dl className="result-list" role="status" aria-live="polite">
            <div><dt>Profit</dt><dd data-testid="pf-profit">{formatMoney(r1.profit)}</dd></div>
            <div><dt>Profit margin</dt><dd data-testid="pf-margin">{r1.margin === null ? 'Not defined' : `${pct(r1.margin)}%`}</dd></div>
            <div><dt>Markup</dt><dd data-testid="pf-markup">{r1.markup === null ? 'Not defined' : `${pct(r1.markup)}%`}</dd></div>
          </dl>
        ) : (
          <p className="muted">Enter the cost and the selling price.</p>
        )}
      </Card>
      <Card title="Price for a target">
        <div className="controls">
          <Field label="Cost" value={cost2} onChange={setCost2} />
          <label className="field">
            <span>Target based on</span>
            <select value={mode} onChange={(e) => setMode(e.target.value as 'margin' | 'markup')}>
              <option value="margin">Profit margin</option>
              <option value="markup">Markup</option>
            </select>
          </label>
          <Field label={mode === 'margin' ? 'Target margin (%)' : 'Target markup (%)'} value={target} onChange={setTarget} />
        </div>
        {err2 ? (
          <p className="error" role="status">{err2}</p>
        ) : r2 ? (
          <dl className="result-list" role="status" aria-live="polite">
            <div><dt>Selling price</dt><dd data-testid="pt-price"><strong>{formatMoney(r2.price)}</strong></dd></div>
            <div><dt>Profit</dt><dd data-testid="pt-profit">{formatMoney(r2.profit)}</dd></div>
          </dl>
        ) : (
          <p className="muted">Enter the cost and a target.</p>
        )}
      </Card>
    </div>
  );
}
