'use client';

import { useState } from 'react';
import { CATEGORIES, convertUnit, formatNumber } from '@/lib/units/convert';
import { Card, num } from './CalcParts';

export function UnitConverter() {
  const [cat, setCat] = useState('length');
  const [from, setFrom] = useState('mi');
  const [to, setTo] = useState('km');
  const [value, setValue] = useState('1');

  const category = CATEGORIES.find((c) => c.id === cat)!;
  const v = num(value);
  const result = v !== null ? convertUnit(cat, v, from, to) : null;

  const pickCategory = (id: string) => {
    const c = CATEGORIES.find((x) => x.id === id)!;
    setCat(id);
    setFrom(c.units[0].id);
    setTo(c.units[1].id);
  };
  const label = (id: string) => category.units.find((u) => u.id === id)?.label ?? id;

  return (
    <Card title="Convert units">
      <div className="controls">
        <label className="field">
          <span>Category</span>
          <select value={cat} onChange={(e) => pickCategory(e.target.value)}>
            {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
        </label>
        <label className="field">
          <span>Value</span>
          <input type="number" step="any" inputMode="decimal" value={value} onChange={(e) => setValue(e.target.value)} />
        </label>
        <label className="field">
          <span>From</span>
          <select value={from} onChange={(e) => setFrom(e.target.value)}>
            {category.units.map((u) => <option key={u.id} value={u.id}>{u.label}</option>)}
          </select>
        </label>
        <label className="field">
          <span>To</span>
          <select value={to} onChange={(e) => setTo(e.target.value)}>
            {category.units.map((u) => <option key={u.id} value={u.id}>{u.label}</option>)}
          </select>
        </label>
      </div>
      <div className="actions">
        <button type="button" className="btn" onClick={() => { setFrom(to); setTo(from); }}>Swap units</button>
      </div>
      <p className="calc-result" role="status" aria-live="polite" data-testid="unit-result">
        {result === null ? <span className="muted">Enter a value to convert.</span> : <><strong>{formatNumber(v!)}</strong> {label(from)} = <strong>{formatNumber(result)}</strong> {label(to)}</>}
      </p>
    </Card>
  );
}
