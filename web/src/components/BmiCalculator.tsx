'use client';

import { useState } from 'react';
import { bmi, bmiImperial } from '@/lib/calc/health';
import { Card, Field, num } from './CalcParts';

export function BmiCalculator() {
  const [unit, setUnit] = useState<'metric' | 'imperial'>('metric');
  const [kg, setKg] = useState('70');
  const [cm, setCm] = useState('175');
  const [lb, setLb] = useState('');
  const [ft, setFt] = useState('');
  const [inch, setInch] = useState('');

  let weight: number | null, height: number | null;
  if (unit === 'metric') { weight = num(kg); height = num(cm); }
  else { weight = num(lb); const f = num(ft), i = num(inch); height = f === null && i === null ? null : (f ?? 0) * 12 + (i ?? 0); }
  let error = '';
  if (weight !== null && weight <= 0) error = 'Weight must be above zero.';
  else if (height !== null && height <= 0) error = 'Height must be above zero.';
  else if (weight !== null && height !== null && ((unit === 'metric' && (height < 50 || height > 272 || weight > 700)) || (unit === 'imperial' && (height < 20 || height > 107 || weight > 1500)))) error = 'Check the numbers: they look too large or too small for a person.';
  const r = weight !== null && height !== null && !error ? (unit === 'metric' ? bmi(weight, height) : bmiImperial(weight, height)) : null;
  const range = r ? (unit === 'metric' ? `${r.minKg} to ${r.maxKg} kg` : `${Math.round((r.minKg / 0.45359237) * 10) / 10} to ${Math.round((r.maxKg / 0.45359237) * 10) / 10} lb`) : '';

  return (
    <div className="calc-grid">
      <Card title="Your measurements">
        <div className="mode-row" role="group" aria-label="Units">
          <button type="button" className={`btn ${unit === 'metric' ? 'btn-primary' : ''}`} aria-pressed={unit === 'metric'} onClick={() => setUnit('metric')}>Metric (kg, cm)</button>
          <button type="button" className={`btn ${unit === 'imperial' ? 'btn-primary' : ''}`} aria-pressed={unit === 'imperial'} onClick={() => setUnit('imperial')}>Imperial (lb, ft, in)</button>
        </div>
        <div className="controls">
          {unit === 'metric' ? (
            <>
              <Field label="Weight (kg)" value={kg} onChange={setKg} />
              <Field label="Height (cm)" value={cm} onChange={setCm} />
            </>
          ) : (
            <>
              <Field label="Weight (lb)" value={lb} onChange={setLb} />
              <Field label="Height (ft)" value={ft} onChange={setFt} />
              <Field label="Height (in)" value={inch} onChange={setInch} />
            </>
          )}
        </div>
        {error && <p className="error" role="status">{error}</p>}
      </Card>
      <Card title="Your BMI">
        {r ? (
          <>
            <dl className="result-list" role="status" aria-live="polite">
              <div><dt>BMI</dt><dd data-testid="bmi-value"><strong>{r.bmi}</strong></dd></div>
              <div><dt>Category</dt><dd data-testid="bmi-category">{r.category}</dd></div>
              <div><dt>Normal weight range for your height</dt><dd data-testid="bmi-range">{range}</dd></div>
            </dl>
            <p className="muted note">For adults aged 20 and over. BMI is a rough guide, not a diagnosis.</p>
          </>
        ) : (
          <p className="muted">Enter your weight and height.</p>
        )}
      </Card>
    </div>
  );
}
