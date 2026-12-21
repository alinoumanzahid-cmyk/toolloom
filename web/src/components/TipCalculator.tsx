'use client';

import { useState } from 'react';
import { tipSplit } from '@/lib/calc/tip';
import { formatMoney } from '@/lib/finance/money';
import { Card, Field, num } from './CalcParts';

const PRESETS = [10, 15, 18, 20, 25];

export function TipCalculator() {
  const [bill, setBill] = useState('85');
  const [tip, setTip] = useState('18');
  const [people, setPeople] = useState('1');
  const [roundUp, setRoundUp] = useState(false);

  const b = num(bill), t = num(tip), p = num(people);
  let error = '';
  if (b !== null && b < 0) error = 'The bill cannot be negative.';
  else if (t !== null && (t < 0 || t > 100)) error = 'The tip must be between 0% and 100%.';
  else if (p !== null && (p < 1 || p > 100 || !Number.isInteger(p))) error = 'The number of people must be a whole number from 1 to 100.';
  const r = !error && b !== null && t !== null && p !== null ? tipSplit(b, t, p, roundUp) : null;

  return (
    <div className="calc-grid">
      <Card title="Bill and tip">
        <div className="controls">
          <Field label="Bill amount" value={bill} onChange={setBill} />
          <Field label="Tip (%)" value={tip} onChange={setTip} />
          <Field label="Number of people" value={people} onChange={setPeople} />
        </div>
        <div className="actions" role="group" aria-label="Tip presets">
          {PRESETS.map((x) => <button key={x} type="button" className="btn" onClick={() => setTip(String(x))} aria-pressed={t === x}>{x}%</button>)}
        </div>
        <label className="check"><input type="checkbox" checked={roundUp} onChange={(e) => setRoundUp(e.target.checked)} /> Round each person&apos;s share up to a whole amount</label>
      </Card>
      <Card title="Result">
        {error ? <p className="error" role="status">{error}</p> : r ? (
          <dl className="result-list" role="status" aria-live="polite">
            <div><dt>Tip</dt><dd data-testid="tip-amount">{formatMoney(r.tip)}</dd></div>
            <div><dt>Total</dt><dd data-testid="tip-total">{formatMoney(r.total)}</dd></div>
            <div><dt>Each person pays</dt><dd data-testid="tip-each"><strong>{formatMoney(r.perPerson)}</strong></dd></div>
            {(p ?? 1) > 1 && <div><dt>Tip per person</dt><dd>{formatMoney(r.tipPerPerson)}</dd></div>}
          </dl>
        ) : <p className="muted">Enter the bill, the tip and the number of people.</p>}
      </Card>
    </div>
  );
}
