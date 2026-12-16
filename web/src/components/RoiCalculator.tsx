'use client';

import { useState } from 'react';
import { formatMoney } from '@/lib/finance/money';
import { roi } from '@/lib/finance/roi';
import { Card, Field, num } from './CalcParts';

const pct = (x: number) => x.toLocaleString('en-US', { maximumFractionDigits: 2 });

export function RoiCalculator() {
  const [invested, setInvested] = useState('1000');
  const [finalValue, setFinalValue] = useState('1500');
  const [years, setYears] = useState('');

  const i = num(invested), f = num(finalValue), y = num(years);
  let error = '';
  if (i !== null && i <= 0) error = 'The amount invested must be above zero.';
  else if (f !== null && f < 0) error = 'The final value cannot be negative.';
  else if (y !== null && y < 0) error = 'The number of years cannot be negative.';
  const r = i !== null && f !== null && !error ? roi(i, f, y) : null;

  return (
    <div className="calc-grid">
      <Card title="Your investment">
        <div className="controls">
          <Field label="Amount invested" value={invested} onChange={setInvested} />
          <Field label="Final value" value={finalValue} onChange={setFinalValue} />
          <Field label="Years held" hint="optional" value={years} onChange={setYears} />
        </div>
        {error && <p className="error" role="status">{error}</p>}
      </Card>
      <Card title="Your return">
        {r ? (
          <dl className="result-list" role="status" aria-live="polite">
            <div><dt>Net profit</dt><dd data-testid="roi-profit">{formatMoney(r.profit)}</dd></div>
            <div><dt>ROI</dt><dd data-testid="roi-roi"><strong>{pct(r.roi)}%</strong></dd></div>
            {r.annualized !== null && <div><dt>Average per year</dt><dd data-testid="roi-annual">{pct(r.annualized)}%</dd></div>}
          </dl>
        ) : (
          <p className="muted">Enter the amount invested and the final value.</p>
        )}
      </Card>
    </div>
  );
}
