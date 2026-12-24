'use client';

import { useState } from 'react';
import { useScreen } from '@/i18n/Screen';
import { Card, Field, num } from './CalcParts';
import { applyPercent, formatResult, percentChange, percentOf, whatPercent, reversePercent } from '@/lib/calc/percentage';

function ResultCard({ title, result, unit, error, children }: { title: string; result: string; unit?: string; error?: string; children: React.ReactNode }) {
  const { s } = useScreen();
  return (
    <Card title={title}>
      <div className="controls">{children}</div>
      {error ? (
        <p className="error" role="status">{error}</p>
      ) : (
        <p className="calc-result" role="status" aria-live="polite" data-testid="result">
          {result ? <><strong>{result}</strong>{unit}</> : <span className="muted">{s('enterBoth')}</span>}
        </p>
      )}
    </Card>
  );
}

export function PercentageCalculator() {
  const { s } = useScreen();
  const [a1, setA1] = useState('20'); const [b1, setB1] = useState('150');
  const [a2, setA2] = useState('30'); const [b2, setB2] = useState('120');
  const [a3, setA3] = useState('80'); const [b3, setB3] = useState('100');
  const [a4, setA4] = useState('200'); const [b4, setB4] = useState('15');
  const [reverse,setReverse] = useState('');
  const [reverseRate,setReverseRate] = useState('');
  const [reverseDir,setReverseDir] = useState<'increase' | 'decrease'>('decrease');
  const [dir, setDir] = useState<'increase' | 'decrease'>('increase');

  const [n1, m1, n2, m2, n3, m3, n4, m4] = [a1, b1, a2, b2, a3, b3, a4, b4].map(num);
  const r1 = n1 !== null && m1 !== null ? formatResult(percentOf(n1, m1)) : '';
  const p2 = n2 !== null && m2 !== null ? whatPercent(n2, m2) : null;
  const p3 = n3 !== null && m3 !== null ? percentChange(n3, m3) : null;
  const r4 = n4 !== null && m4 !== null ? formatResult(applyPercent(m4, n4, dir)) : '';

  const rv=num(reverse), rr=num(reverseRate);
  const original=rv!==null && rr!==null?reversePercent(rv,rr,reverseDir):null;
  return (
    <div className="calc-grid">
      <ResultCard title={s('card.percentOf.title')} result={r1}>
        <Field label={s('percent')} value={a1} onChange={setA1} />
        <Field label={s('ofNumber')} value={b1} onChange={setB1} />
      </ResultCard>
      <ResultCard title={s('card.whatPercent.title')} result={p2 === null ? '' : formatResult(p2)} unit="%" error={n2 !== null && m2 !== null && m2 === 0 ? s('error.divideByZero') : undefined}>
        <Field label={s('numberX')} value={a2} onChange={setA2} />
        <Field label={s('totalY')} value={b2} onChange={setB2} />
      </ResultCard>
      <ResultCard title={s('card.change.title')} result={p3 === null ? '' : `${p3 > 0 ? '+' : ''}${formatResult(p3)}`} unit="%" error={n3 === 0 && m3 !== null ? s('error.fromZero') : undefined}>
        <Field label={s('oldValueX')} value={a3} onChange={setA3} />
        <Field label={s('newValueY')} value={b3} onChange={setB3} />
      </ResultCard>
      <ResultCard title={s('card.adjust.title')} result={r4}>
        <Field label={s('percent')} value={a4} onChange={setA4} />
        <Field label={s('number')} value={b4} onChange={setB4} />
        <label className="field">
          <span>{s('direction')}</span>
          <select value={dir} onChange={(e) => setDir(e.target.value as 'increase' | 'decrease')}>
            <option value="increase">{s('increase')}</option>
            <option value="decrease">{s('decrease')}</option>
          </select>
        </label>
      </ResultCard>
      <ResultCard title={s('everyday.reverse')} result={formatResult(original)} error={rv!==null && rr!==null && original===null?s('error.divideByZero'):undefined}>
        <Field label={s('newValueY')} value={reverse} onChange={setReverse}/>
        <Field label={s('percent')} value={reverseRate} onChange={setReverseRate}/>
        <label className="field"><span>{s('direction')}</span><select value={reverseDir} onChange={event=>setReverseDir(event.target.value as 'increase'|'decrease')}><option value="increase">{s('increase')}</option><option value="decrease">{s('decrease')}</option></select></label>
      </ResultCard>
    </div>
  );
}
