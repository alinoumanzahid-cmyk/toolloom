'use client';

import { useState } from 'react';
import { formatMoney } from '@/lib/finance/money';
import { roas } from '@/lib/finance/roas';
import { Card, Field, num } from './CalcParts';

const f2 = (x: number) => x.toLocaleString('en-US', { maximumFractionDigits: 2 });

export function RoasCalculator() {
  const [spend, setSpend] = useState('500');
  const [revenue, setRevenue] = useState('2000');
  const [margin, setMargin] = useState('');

  const s = num(spend), v = num(revenue), mg = margin.trim() === '' ? null : num(margin);
  let error = '';
  if (s !== null && s <= 0) error = 'Ad spend must be above zero.';
  else if (v !== null && v < 0) error = 'Revenue cannot be negative.';
  else if (margin.trim() !== '' && (mg === null || mg <= 0 || mg > 100)) error = 'Profit margin must be above 0 and no more than 100.';
  const r = s !== null && v !== null && !error ? roas(s, v, mg) : null;

  return (
    <div className="calc-grid">
      <Card title="Your ads">
        <div className="controls">
          <Field label="Ad spend" value={spend} onChange={setSpend} />
          <Field label="Revenue from ads" value={revenue} onChange={setRevenue} />
          <Field label="Profit margin before ads (%)" hint="optional" value={margin} onChange={setMargin} />
        </div>
        {error && <p className="error" role="status">{error}</p>}
      </Card>
      <Card title="Your results">
        {r ? (
          <dl className="result-list" role="status" aria-live="polite">
            <div><dt>ROAS</dt><dd data-testid="roas-roas"><strong>{f2(r.roas)}x</strong></dd></div>
            <div><dt>Return</dt><dd data-testid="roas-return">{f2(r.returnPercent)}%</dd></div>
            {r.acos !== null && <div><dt>ACOS</dt><dd data-testid="roas-acos">{f2(r.acos)}%</dd></div>}
            {r.breakEven !== null && <div><dt>Break-even ROAS</dt><dd data-testid="roas-breakeven">{f2(r.breakEven)}x</dd></div>}
            {r.profit !== null && <div><dt>Profit after ad spend</dt><dd data-testid="roas-profit">{formatMoney(r.profit)}</dd></div>}
          </dl>
        ) : (
          <p className="muted">Enter your ad spend and revenue.</p>
        )}
      </Card>
    </div>
  );
}
