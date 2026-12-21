'use client';

import { useState } from 'react';
import { discount, findDiscountPercent } from '@/lib/finance/discount';
import { formatMoney } from '@/lib/finance/money';
import { useScreen } from '@/i18n/Screen';
import { Card, Field, num } from './CalcParts';

const pct = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 2 });

export function DiscountCalculator() {
  const { s } = useScreen();
  const [price, setPrice] = useState('80');
  const [p1, setP1] = useState('25');
  const [p2, setP2] = useState('');
  const [tax, setTax] = useState('');
  const [orig, setOrig] = useState('');
  const [sale, setSale] = useState('');

  const price_ = num(price), d1 = num(p1), d2 = num(p2) ?? 0, t = num(tax) ?? 0;
  let error = '';
  if (price_ !== null && price_ < 0) error = s('error.negative');
  else if ([d1, d2].some((d) => d !== null && (d < 0 || d > 100))) error = s('error.discountRange');
  else if (t < 0 || t > 100) error = s('error.taxRange');
  const r = price_ !== null && d1 !== null && !error ? discount(price_, d1, d2, t) : null;

  const o = num(orig), sp = num(sale);
  const found = o !== null && sp !== null ? findDiscountPercent(o, sp) : null;
  const withStrong = (text: string, value: string) => {
    const [a, b] = text.split('\u0001');
    return <>{a}<strong>{value}</strong>{b}</>;
  };

  return (
    <div className="calc-grid">
      <Card title={s('card.after')}>
        <div className="controls">
          <Field label={s('field.originalPrice')} value={price} onChange={setPrice} />
          <Field label={s('field.discount')} value={p1} onChange={setP1} />
          <Field label={s('field.extraDiscount')} hint={s('hint.optional')} value={p2} onChange={setP2} />
          <Field label={s('field.tax')} hint={s('hint.optional')} value={tax} onChange={setTax} />
        </div>
        {error ? (
          <p className="error" role="status">{error}</p>
        ) : r ? (
          <dl className="result-list" role="status" aria-live="polite">
            <div><dt>{s('result.salePrice')}</dt><dd data-testid="disc-after">{formatMoney(r.afterDiscount)}</dd></div>
            <div><dt>{s('result.save')}</dt><dd data-testid="disc-saved">{s('result.saveValue', { amount: formatMoney(r.saved), percent: pct(r.effectivePercent) })}</dd></div>
            {t > 0 && <div><dt>{s('result.tax')}</dt><dd data-testid="disc-tax">{formatMoney(r.tax)}</dd></div>}
            <div><dt>{s('result.total')}</dt><dd data-testid="disc-total"><strong>{formatMoney(r.total)}</strong></dd></div>
          </dl>
        ) : (
          <p className="muted">{s('prompt.enterPrice')}</p>
        )}
      </Card>
      <Card title={s('card.find')}>
        <div className="controls">
          <Field label={s('field.originalPrice')} value={orig} onChange={setOrig} />
          <Field label={s('field.salePrice')} value={sale} onChange={setSale} />
        </div>
        <p className="calc-result" role="status" aria-live="polite" data-testid="disc-found">
          {o !== null && sp !== null && o <= 0 ? (
            <span className="error">{s('error.originalZero')}</span>
          ) : found === null ? (
            <span className="muted">{s('prompt.enterBoth')}</span>
          ) : found < 0 ? (
            withStrong(s('found.increase', { value: '\u0001' }), `${pct(-found)}%`)
          ) : (
            withStrong(s('found.off', { value: '\u0001' }), `${pct(found)}%`)
          )}
        </p>
      </Card>
    </div>
  );
}
