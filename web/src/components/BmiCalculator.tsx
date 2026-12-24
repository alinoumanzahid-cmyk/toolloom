'use client';

import { useState } from 'react';
import { bmi, bmiImperial } from '@/lib/calc/health';
import { Card, Field, num } from './CalcParts';
import { Regional } from './Regional';
import type { Region } from '@/lib/region';
import { useScreen } from '@/i18n/Screen';

export function BmiCalculator() {
  return <Regional>{(r) => <Bmi region={r} />}</Regional>;
}

function Bmi({ region }: { region: Region }) {
  const us = region === 'us';
  const { s } = useScreen();
  const categoryLabels: Record<string, string> = { 'Underweight': s('category.underweight'), 'Normal weight': s('category.normal'), 'Overweight': s('category.overweight'), 'Obese': s('category.obese') };
  const [unit, setUnit] = useState<'metric' | 'imperial'>(us ? 'imperial' : 'metric');
  const [kg, setKg] = useState('70');
  const [cm, setCm] = useState('175');
  const [lb, setLb] = useState(us ? '160' : '');
  const [ft, setFt] = useState(us ? '5' : '');
  const [inch, setInch] = useState(us ? '9' : '');

  let weight: number | null, height: number | null;
  if (unit === 'metric') { weight = num(kg); height = num(cm); }
  else { weight = num(lb); const f = num(ft), i = num(inch); height = f === null && i === null ? null : (f ?? 0) * 12 + (i ?? 0); }
  let error = '';
  if (weight !== null && weight <= 0) error = s('error.weightZero');
  else if (height !== null && height <= 0) error = s('error.heightZero');
  else if (weight !== null && height !== null && ((unit === 'metric' && (height < 50 || height > 272 || weight > 700)) || (unit === 'imperial' && (height < 20 || height > 107 || weight > 1500)))) error = s('error.implausible');
  const r = weight !== null && height !== null && !error ? (unit === 'metric' ? bmi(weight, height) : bmiImperial(weight, height)) : null;
  const range = r ? (unit === 'metric' ? s('range.metric', { min: r.minKg, max: r.maxKg }) : s('range.imperial', { min: Math.round((r.minKg / 0.45359237) * 10) / 10, max: Math.round((r.maxKg / 0.45359237) * 10) / 10 })) : '';

  return (
    <div className="calc-grid">
      <Card title={s('card.measurements')}>
        <div className="mode-row" role="group" aria-label={s('units.label')}>
          <button type="button" className={`btn ${unit === 'metric' ? 'btn-primary' : ''}`} aria-pressed={unit === 'metric'} onClick={() => setUnit('metric')}>{s('units.metric')}</button>
          <button type="button" className={`btn ${unit === 'imperial' ? 'btn-primary' : ''}`} aria-pressed={unit === 'imperial'} onClick={() => setUnit('imperial')}>{s('units.imperial')}</button>
        </div>
        <div className="controls">
          {unit === 'metric' ? (
            <>
              <Field label={s('field.weightKg')} value={kg} onChange={setKg} />
              <Field label={s('field.heightCm')} value={cm} onChange={setCm} />
            </>
          ) : (
            <>
              <Field label={s('field.weightLb')} value={lb} onChange={setLb} />
              <Field label={s('field.heightFt')} value={ft} onChange={setFt} />
              <Field label={s('field.heightIn')} value={inch} onChange={setInch} />
            </>
          )}
        </div>
        {error && <p className="error" role="status">{error}</p>}
      </Card>
      <Card title={s('card.bmi')}>
        {r ? (
          <>
            <dl className="result-list" aria-live="polite" aria-atomic="true">
              <div><dt>{s('result.bmi')}</dt><dd data-testid="bmi-value"><strong>{r.bmi}</strong></dd></div>
              <div><dt>{s('result.category')}</dt><dd data-testid="bmi-category">{categoryLabels[r.category] ?? r.category}</dd></div>
              <div><dt>{s('result.range')}</dt><dd data-testid="bmi-range">{range}</dd></div>
            </dl>
            <p className="muted note">{s('note')}</p>
          </>
        ) : (
          <p className="muted">{s('empty')}</p>
        )}
      </Card>
    </div>
  );
}
