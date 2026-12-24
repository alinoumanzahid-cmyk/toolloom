'use client';

import { useState } from 'react';
import { useScreen } from '@/i18n/Screen';
import { ACCOUNT_CURRENCIES, formatAccountMoney } from '@/lib/finance/money';
import { roi } from '@/lib/finance/roi';
import { Card, Field, num, numOrZero } from './CalcParts';

const pct = (x: number) => x.toLocaleString('en-US', { maximumFractionDigits: 2 });

export function RoiCalculator() {
  const { s, locale } = useScreen();
  const [currency, setCurrency] = useState('USD');
  const [purchaseFee, setPurchaseFee] = useState('0');
  const [saleFee, setSaleFee] = useState('0');
  const [income, setIncome] = useState('0');
  const [invested, setInvested] = useState('1000');
  const [finalValue, setFinalValue] = useState('1500');
  const [years, setYears] = useState('');

  const i = num(invested), f = num(finalValue), y = num(years);
  const purchase = numOrZero(purchaseFee), sale = numOrZero(saleFee), cash = numOrZero(income);
  let error = '';
  if (i !== null && i <= 0) error = s('error.amountPositive');
  else if (f !== null && f < 0) error = s('error.finalNegative');
  else if (y !== null && y < 0) error = s('error.yearsNegative');
  else if ((i ?? 0) > 1e12 || (f ?? 0) > 1e12) error = s('error.values');
  else if ([purchase, sale, cash].some(value => value === null || value < 0 || value > 1e12)) error = s('error.values');
  const netValue = f === null || sale === null || cash === null ? null : f - sale + cash;
  const cost = i === null || purchase === null ? null : i + purchase;
  const raw = cost !== null && netValue !== null && !error ? roi(cost, netValue, netValue >= 0 ? y : null) : null;
  const r = raw && Number.isFinite(raw.roi) && Number.isFinite(raw.profit) ? raw : null;
  const money = (value: number) => formatAccountMoney(value, locale, currency);

  return (
    <div className="calc-grid">
      <Card title={s('investment.title')}>
        <div className="controls">
          <label className="field"><span>{s('forex.currency')}</span><select value={currency} onChange={event => setCurrency(event.target.value)}>{ACCOUNT_CURRENCIES.map(code => <option key={code}>{code}</option>)}</select></label>
          <Field label={s('field.invested')} value={invested} onChange={setInvested} />
          <Field label={s('field.finalValue')} value={finalValue} onChange={setFinalValue} />
          <Field label={s('stock.fee')} value={purchaseFee} onChange={setPurchaseFee} />
          <Field label={s('stock.saleFee')} value={saleFee} onChange={setSaleFee} />
          <Field label={s('roi.income')} value={income} onChange={setIncome} />
          <Field label={s('field.years')} hint={s('field.optional')} value={years} onChange={setYears} />
        </div>
        {error && <p className="error" role="status">{error}</p>}
      </Card>
      <Card title={s('return.title')}>
        {r ? (
          <dl className="result-list" aria-live="polite" aria-atomic="true">
            <div><dt>{s('result.profit')}</dt><dd data-testid="roi-profit">{money(r.profit)}</dd></div>
            <div><dt>{s('result.roi')}</dt><dd data-testid="roi-roi"><strong>{pct(r.roi)}%</strong></dd></div>
            <div><dt>{s('roi.cost')}</dt><dd>{money(cost!)}</dd></div>
            <div><dt>{s('roi.netValue')}</dt><dd>{money(netValue!)}</dd></div>
            {r.annualized !== null && Number.isFinite(r.annualized) && <div><dt>{s('result.annual')}</dt><dd data-testid="roi-annual">{pct(r.annualized)}%</dd></div>}
          </dl>
        ) : (
          <p className="muted">{s('empty')}</p>
        )}
        <p className="muted note">{s('roi.assumptions')}</p>
      </Card>
    </div>
  );
}
