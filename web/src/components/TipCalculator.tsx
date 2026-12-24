'use client';

import { useState } from 'react';
import { useScreen } from '@/i18n/Screen';
import { tipSplit } from '@/lib/calc/tip';
import { ACCOUNT_CURRENCIES,formatAccountMoney,formatMoney as plainMoney } from '@/lib/finance/money';
import { Card, Field, num, numOrZero } from './CalcParts';

const PRESETS = [10, 15, 18, 20, 25];

export function TipCalculator() {
  const { s,locale } = useScreen();
  const [currency,setCurrency]=useState('');
  const [excluded,setExcluded]=useState('0');
  const formatMoney=(value:number)=>currency?formatAccountMoney(value,locale,currency):plainMoney(value);
  const [bill, setBill] = useState('85');
  const [tip, setTip] = useState('18');
  const [people, setPeople] = useState('1');
  const [roundUp, setRoundUp] = useState(false);

  const b = num(bill), t = num(tip), p = num(people), excludedAmount=numOrZero(excluded);
  let error = '';
  if (b !== null && b < 0) error = s('error.billNegative');
  else if (excludedAmount===null || excludedAmount<0 || (b!==null && excludedAmount>b)) error=s('everyday.excludeError');
  else if (t !== null && (t < 0 || t > 100)) error = s('error.tipRange');
  else if (p !== null && (p < 1 || p > 100 || !Number.isInteger(p))) error = s('error.people');
  const r = !error && b !== null && t !== null && p !== null ? tipSplit(b, t, p, roundUp, excludedAmount!) : null;

  return (
    <div className="calc-grid">
      <Card title={s('billAndTip')}>
        <div className="controls">
          <label className="field"><span>{s('forex.currency')}</span><select value={currency} onChange={event=>setCurrency(event.target.value)}><option value="">{s('loan.currencyDefault')}</option>{ACCOUNT_CURRENCIES.map(code=><option key={code}>{code}</option>)}</select></label>
          <Field label={s('everyday.excluded')} value={excluded} onChange={setExcluded}/>
          <Field label={s('billAmount')} value={bill} onChange={setBill} />
          <Field label={s('tipPercent')} value={tip} onChange={setTip} />
          <Field label={s('numberOfPeople')} value={people} onChange={setPeople} />
        </div>
        <div className="actions" role="group" aria-label={s('presets')}>
          {PRESETS.map((x) => <button key={x} type="button" className="btn" onClick={() => setTip(String(x))} aria-pressed={t === x}>{s('percentValue', { n: x })}</button>)}
        </div>
        <label className="check"><input type="checkbox" checked={roundUp} onChange={(e) => setRoundUp(e.target.checked)} /> {s('roundUp')}</label>
      </Card>
      <Card title={s('result')}>
        {error ? <p className="error" role="status">{error}</p> : r ? (
          <dl className="result-list" aria-live="polite" aria-atomic="true">
            <div><dt>{s('tip')}</dt><dd data-testid="tip-amount">{formatMoney(r.tip)}</dd></div>
            <div><dt>{s('total')}</dt><dd data-testid="tip-total">{formatMoney(r.total)}</dd></div>
            <div><dt>{s('eachPays')}</dt><dd data-testid="tip-each"><strong>{formatMoney(r.perPerson)}</strong></dd></div>
            {(p ?? 1) > 1 && <div><dt>{s('tipPerPerson')}</dt><dd>{formatMoney(r.tipPerPerson)}</dd></div>}
          </dl>
        ) : <p className="muted">{s('empty')}</p>}
      </Card>
    </div>
  );
}
