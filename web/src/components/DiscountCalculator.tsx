'use client';

import { useState } from 'react';
import { discount, findDiscountPercent } from '@/lib/finance/discount';
import { formatMoney } from '@/lib/finance/money';
import { Card, Field, num } from './CalcParts';

const pct = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 2 });

export function DiscountCalculator() {
  const [price, setPrice] = useState('80');
  const [p1, setP1] = useState('25');
  const [p2, setP2] = useState('');
  const [tax, setTax] = useState('');
  const [orig, setOrig] = useState('');
  const [sale, setSale] = useState('');

  const price_ = num(price), d1 = num(p1), d2 = num(p2) ?? 0, t = num(tax) ?? 0;
  let error = '';
  if (price_ !== null && price_ < 0) error = 'The price cannot be negative.';
  else if ([d1, d2].some((d) => d !== null && (d < 0 || d > 100))) error = 'Discounts must be between 0 and 100%.';
  else if (t < 0 || t > 100) error = 'Tax must be between 0 and 100%.';
  const r = price_ !== null && d1 !== null && !error ? discount(price_, d1, d2, t) : null;

  const o = num(orig), s = num(sale);
  const found = o !== null && s !== null ? findDiscountPercent(o, s) : null;

  return (
    <div className="calc-grid">
      <Card title="Price after discount">
        <div className="controls">
          <Field label="Original price" value={price} onChange={setPrice} />
          <Field label="Discount (%)" value={p1} onChange={setP1} />
          <Field label="Extra discount (%)" hint="optional" value={p2} onChange={setP2} />
          <Field label="Sales tax or VAT (%)" hint="optional" value={tax} onChange={setTax} />
        </div>
        {error ? (
          <p className="error" role="status">{error}</p>
        ) : r ? (
          <dl className="result-list" role="status" aria-live="polite">
            <div><dt>Sale price</dt><dd data-testid="disc-after">{formatMoney(r.afterDiscount)}</dd></div>
            <div><dt>You save</dt><dd data-testid="disc-saved">{formatMoney(r.saved)} ({pct(r.effectivePercent)}%)</dd></div>
            {t > 0 && <div><dt>Tax</dt><dd data-testid="disc-tax">{formatMoney(r.tax)}</dd></div>}
            <div><dt>Total to pay</dt><dd data-testid="disc-total"><strong>{formatMoney(r.total)}</strong></dd></div>
          </dl>
        ) : (
          <p className="muted">Enter a price and a discount.</p>
        )}
      </Card>
      <Card title="Find the discount percent">
        <div className="controls">
          <Field label="Original price" value={orig} onChange={setOrig} />
          <Field label="Sale price" value={sale} onChange={setSale} />
        </div>
        <p className="calc-result" role="status" aria-live="polite" data-testid="disc-found">
          {o !== null && s !== null && o <= 0 ? (
            <span className="error">The original price must be above zero.</span>
          ) : found === null ? (
            <span className="muted">Enter both prices</span>
          ) : found < 0 ? (
            <>Price increase of <strong>{pct(-found)}%</strong></>
          ) : (
            <><strong>{pct(found)}%</strong> off</>
          )}
        </p>
      </Card>
    </div>
  );
}
