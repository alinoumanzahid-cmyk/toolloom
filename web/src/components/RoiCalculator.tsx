'use client';

import { useState } from 'react';
import { useScreen } from '@/i18n/Screen';
import { formatMoney } from '@/lib/finance/money';
import { roi } from '@/lib/finance/roi';
import { Card, Field, num } from './CalcParts';

const pct = (x: number) => x.toLocaleString('en-US', { maximumFractionDigits: 2 });

export function RoiCalculator() {
  const { s } = useScreen();
  const [invested, setInvested] = useState('1000');
  const [finalValue, setFinalValue] = useState('1500');
  const [years, setYears] = useState('');

  const i = num(invested), f = num(finalValue), y = num(years);
  let error = '';
  if (i !== null && i <= 0) error = s('error.amountPositive');
  else if (f !== null && f < 0) error = s('error.finalNegative');
  else if (y !== null && y < 0) error = s('error.yearsNegative');
  const r = i !== null && f !== null && !error ? roi(i, f, y) : null;

  return (
    <div className="calc-grid">
      <Card title={s('investment.title')}>
        <div className="controls">
          <Field label={s('field.invested')} value={invested} onChange={setInvested} />
          <Field label={s('field.finalValue')} value={finalValue} onChange={setFinalValue} />
          <Field label={s('field.years')} hint={s('field.optional')} value={years} onChange={setYears} />
        </div>
        {error && <p className="error" role="status">{error}</p>}
      </Card>
      <Card title={s('return.title')}>
        {r ? (
          <dl className="result-list" role="status" aria-live="polite">
            <div><dt>{s('result.profit')}</dt><dd data-testid="roi-profit">{formatMoney(r.profit)}</dd></div>
            <div><dt>{s('result.roi')}</dt><dd data-testid="roi-roi"><strong>{pct(r.roi)}%</strong></dd></div>
            {r.annualized !== null && <div><dt>{s('result.annual')}</dt><dd data-testid="roi-annual">{pct(r.annualized)}%</dd></div>}
          </dl>
        ) : (
          <p className="muted">{s('empty')}</p>
        )}
      </Card>
    </div>
  );
}
