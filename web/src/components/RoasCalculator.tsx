'use client';

import { useState } from 'react';
import { formatMoney } from '@/lib/finance/money';
import { roas } from '@/lib/finance/roas';
import { useScreen } from '@/i18n/Screen';
import { Card, Field, num } from './CalcParts';

const f2 = (x: number) => x.toLocaleString('en-US', { maximumFractionDigits: 2 });

export function RoasCalculator() {
  const { s } = useScreen();
  const [spend, setSpend] = useState('500');
  const [revenue, setRevenue] = useState('2000');
  const [margin, setMargin] = useState('');

  const sp = num(spend), v = num(revenue), mg = margin.trim() === '' ? null : num(margin);
  let error = '';
  if (sp !== null && sp <= 0) error = s('error.spend');
  else if (v !== null && v < 0) error = s('error.revenue');
  else if (margin.trim() !== '' && (mg === null || mg <= 0 || mg > 100)) error = s('error.margin');
  const r = sp !== null && v !== null && !error ? roas(sp, v, mg) : null;

  return (
    <div className="calc-grid">
      <Card title={s('yourAds')}>
        <div className="controls">
          <Field label={s('adSpend')} value={spend} onChange={setSpend} />
          <Field label={s('revenue')} value={revenue} onChange={setRevenue} />
          <Field label={s('margin')} hint={s('optional')} value={margin} onChange={setMargin} />
        </div>
        {error && <p className="error" role="status">{error}</p>}
      </Card>
      <Card title={s('yourResults')}>
        {r ? (
          <dl className="result-list" role="status" aria-live="polite">
            <div><dt>{s('roas')}</dt><dd data-testid="roas-roas"><strong>{f2(r.roas)}x</strong></dd></div>
            <div><dt>{s('return')}</dt><dd data-testid="roas-return">{f2(r.returnPercent)}%</dd></div>
            {r.acos !== null && <div><dt>{s('acos')}</dt><dd data-testid="roas-acos">{f2(r.acos)}%</dd></div>}
            {r.breakEven !== null && <div><dt>{s('breakEven')}</dt><dd data-testid="roas-breakeven">{f2(r.breakEven)}x</dd></div>}
            {r.profit !== null && <div><dt>{s('profit')}</dt><dd data-testid="roas-profit">{formatMoney(r.profit)}</dd></div>}
          </dl>
        ) : (
          <p className="muted">{s('empty')}</p>
        )}
      </Card>
    </div>
  );
}
