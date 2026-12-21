'use client';

import { useState } from 'react';
import { CATEGORIES, convertUnit, formatNumber } from '@/lib/units/convert';
import { Card, num } from './CalcParts';
import { useScreen } from '@/i18n/Screen';

// s('category.length') s('unit.length.mm') s('unit.length.cm')
// s('unit.length.m') s('unit.length.km') s('unit.length.in')
// s('unit.length.ft') s('unit.length.yd') s('unit.length.mi')
// s('unit.length.nmi') s('category.mass') s('unit.mass.mg')
// s('unit.mass.g') s('unit.mass.kg') s('unit.mass.t')
// s('unit.mass.oz') s('unit.mass.lb') s('unit.mass.st')
// s('category.temperature') s('unit.temperature.C') s('unit.temperature.F')
// s('unit.temperature.K') s('category.volume') s('unit.volume.ml')
// s('unit.volume.l') s('unit.volume.m3') s('unit.volume.tsp')
// s('unit.volume.tbsp') s('unit.volume.floz') s('unit.volume.cup')
// s('unit.volume.pt') s('unit.volume.qt') s('unit.volume.gal')
// s('unit.volume.ukfloz') s('unit.volume.ukpt') s('unit.volume.ukgal')
// s('category.area') s('unit.area.cm2') s('unit.area.m2')
// s('unit.area.km2') s('unit.area.ha') s('unit.area.in2')
// s('unit.area.ft2') s('unit.area.yd2') s('unit.area.ac')
// s('unit.area.mi2') s('category.speed') s('unit.speed.ms')
// s('unit.speed.kmh') s('unit.speed.mph') s('unit.speed.kn')
// s('unit.speed.fts') s('category.time') s('unit.time.ms')
// s('unit.time.s') s('unit.time.min') s('unit.time.h')
// s('unit.time.d') s('unit.time.wk')

export function UnitConverter() {
  const { s } = useScreen();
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
  const unitLabel = (cid: string, uid: string) => s(`unit.${cid}.${uid}`);
  const label = (id: string) => (category.units.some((u) => u.id === id) ? unitLabel(cat, id) : id);

  return (
    <Card title={s('title')}>
      <div className="controls">
        <label className="field">
          <span>{s('category')}</span>
          <select value={cat} onChange={(e) => pickCategory(e.target.value)}>
            {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{s(`category.${c.id}`)}</option>)}
          </select>
        </label>
        <label className="field">
          <span>{s('value')}</span>
          <input type="number" step="any" inputMode="decimal" value={value} onChange={(e) => setValue(e.target.value)} />
        </label>
        <label className="field">
          <span>{s('from')}</span>
          <select value={from} onChange={(e) => setFrom(e.target.value)}>
            {category.units.map((u) => <option key={u.id} value={u.id}>{unitLabel(cat, u.id)}</option>)}
          </select>
        </label>
        <label className="field">
          <span>{s('to')}</span>
          <select value={to} onChange={(e) => setTo(e.target.value)}>
            {category.units.map((u) => <option key={u.id} value={u.id}>{unitLabel(cat, u.id)}</option>)}
          </select>
        </label>
      </div>
      <div className="actions">
        <button type="button" className="btn" onClick={() => { setFrom(to); setTo(from); }}>{s('swap')}</button>
      </div>
      <p className="calc-result" role="status" aria-live="polite" data-testid="unit-result">
        {result === null ? <span className="muted">{s('empty')}</span> : <><strong>{formatNumber(v!)}</strong> {label(from)} = <strong>{formatNumber(result)}</strong> {label(to)}</>}
      </p>
    </Card>
  );
}
