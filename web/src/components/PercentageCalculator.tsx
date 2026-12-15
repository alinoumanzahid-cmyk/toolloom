'use client';

import { useState } from 'react';
import { applyPercent, formatResult, percentChange, percentOf, whatPercent } from '@/lib/calc/percentage';

const num = (s: string): number | null => (s.trim() === '' || !Number.isFinite(Number(s)) ? null : Number(s));

function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input type="number" step="any" inputMode="decimal" value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

function Card({ title, result, unit, error, children }: { title: string; result: string; unit?: string; error?: string; children: React.ReactNode }) {
  return (
    <section className="calc-card" aria-label={title}>
      <h2>{title}</h2>
      <div className="controls">{children}</div>
      {error ? (
        <p className="error" role="status">{error}</p>
      ) : (
        <p className="calc-result" role="status" aria-live="polite" data-testid="result">
          {result ? <><strong>{result}</strong>{unit}</> : <span className="muted">Enter both numbers</span>}
        </p>
      )}
    </section>
  );
}

export function PercentageCalculator() {
  const [a1, setA1] = useState(''); const [b1, setB1] = useState('');
  const [a2, setA2] = useState(''); const [b2, setB2] = useState('');
  const [a3, setA3] = useState(''); const [b3, setB3] = useState('');
  const [a4, setA4] = useState(''); const [b4, setB4] = useState('');
  const [dir, setDir] = useState<'increase' | 'decrease'>('increase');

  const [n1, m1, n2, m2, n3, m3, n4, m4] = [a1, b1, a2, b2, a3, b3, a4, b4].map(num);
  const r1 = n1 !== null && m1 !== null ? formatResult(percentOf(n1, m1)) : '';
  const p2 = n2 !== null && m2 !== null ? whatPercent(n2, m2) : null;
  const p3 = n3 !== null && m3 !== null ? percentChange(n3, m3) : null;
  const r4 = n4 !== null && m4 !== null ? formatResult(applyPercent(m4, n4, dir)) : '';

  return (
    <div className="calc-grid">
      <Card title="What is X% of Y?" result={r1}>
        <Field label="Percent (%)" value={a1} onChange={setA1} />
        <Field label="Of the number" value={b1} onChange={setB1} />
      </Card>
      <Card title="X is what percent of Y?" result={p2 === null ? '' : formatResult(p2)} unit="%" error={n2 !== null && m2 !== null && m2 === 0 ? 'Cannot divide by zero.' : undefined}>
        <Field label="Number (X)" value={a2} onChange={setA2} />
        <Field label="Total (Y)" value={b2} onChange={setB2} />
      </Card>
      <Card title="Percentage change from X to Y" result={p3 === null ? '' : `${p3 > 0 ? '+' : ''}${formatResult(p3)}`} unit="%" error={n3 === 0 && m3 !== null ? 'A change from zero cannot be shown as a percentage.' : undefined}>
        <Field label="Old value (X)" value={a3} onChange={setA3} />
        <Field label="New value (Y)" value={b3} onChange={setB3} />
      </Card>
      <Card title="Increase or decrease a number by a percent" result={r4}>
        <Field label="Percent (%)" value={a4} onChange={setA4} />
        <Field label="Number" value={b4} onChange={setB4} />
        <label className="field">
          <span>Direction</span>
          <select value={dir} onChange={(e) => setDir(e.target.value as 'increase' | 'decrease')}>
            <option value="increase">Increase</option>
            <option value="decrease">Decrease</option>
          </select>
        </label>
      </Card>
    </div>
  );
}
