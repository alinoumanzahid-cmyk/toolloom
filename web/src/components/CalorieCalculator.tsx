'use client';

import { useState } from 'react';
import { ACTIVITY, calories, checkCalories, type Activity, type Sex } from '@/lib/calc/calories';
import { Card, Field, num } from './CalcParts';

export function CalorieCalculator() {
  const [units, setUnits] = useState<'metric' | 'imperial'>('metric');
  const [sex, setSex] = useState<Sex>('female');
  const [age, setAge] = useState('30');
  const [weight, setWeight] = useState('70');
  const [height, setHeight] = useState('170');
  const [feet, setFeet] = useState('5');
  const [inches, setInches] = useState('7');
  const [activity, setActivity] = useState<Activity>('light');

  const a = num(age), w = num(weight), h = num(height), ft = num(feet), inch = num(inches);
  const weightKg = w === null ? NaN : units === 'metric' ? w : w * 0.45359237;
  const heightCm = units === 'metric' ? (h ?? NaN) : ft === null ? NaN : (ft * 12 + (inch ?? 0)) * 2.54;
  const input = { sex, age: a ?? NaN, weightKg, heightCm, activity };
  const error = checkCalories(input);
  const r = error ? null : calories(input);
  const below = (n: number) => r && n < r.floor;

  return (
    <div className="calc-grid">
      <Card title="About you">
        <div className="tabs" role="tablist" aria-label="Units">
          {(['metric', 'imperial'] as const).map((u) => <button key={u} role="tab" aria-selected={units === u} className={`tab${units === u ? ' tab-active' : ''}`} onClick={() => setUnits(u)}>{u === 'metric' ? 'Metric (kg, cm)' : 'US (lb, ft, in)'}</button>)}
        </div>
        <div className="controls">
          <label className="field"><span>Sex</span>
            <select value={sex} onChange={(e) => setSex(e.target.value as Sex)}><option value="female">Female</option><option value="male">Male</option></select>
          </label>
          <Field label="Age (years)" value={age} onChange={setAge} />
          <Field label={units === 'metric' ? 'Weight (kg)' : 'Weight (lb)'} value={weight} onChange={setWeight} />
          {units === 'metric' ? <Field label="Height (cm)" value={height} onChange={setHeight} /> : (<><Field label="Height (feet)" value={feet} onChange={setFeet} /><Field label="Height (inches)" value={inches} onChange={setInches} /></>)}
          <label className="field"><span>Activity level</span>
            <select value={activity} onChange={(e) => setActivity(e.target.value as Activity)}>{ACTIVITY.map((x) => <option key={x.key} value={x.key}>{x.label}</option>)}</select>
          </label>
        </div>
      </Card>
      <Card title="Your daily calories">
        {error ? <p className="error" role="status">{error}</p> : r ? (
          <div role="status" aria-live="polite">
            <p className="muted">To keep your weight</p>
            <p className="big-result"><span data-testid="cal-maintain">{r.maintain.toLocaleString('en-US')}</span> <small>calories a day</small></p>
            <dl className="result-list">
              <div><dt>At rest (BMR)</dt><dd data-testid="cal-bmr">{r.bmr.toLocaleString('en-US')}</dd></div>
              <div><dt>Lose about 0.25 kg (0.5 lb) a week</dt><dd>{r.loseSlow.toLocaleString('en-US')}</dd></div>
              <div><dt>Lose about 0.5 kg (1 lb) a week</dt><dd data-testid="cal-lose">{r.lose.toLocaleString('en-US')}{below(r.lose) && ' *'}</dd></div>
              <div><dt>Lose about 1 kg (2 lb) a week</dt><dd>{r.loseFast.toLocaleString('en-US')}{below(r.loseFast) && ' *'}</dd></div>
              <div><dt>Gain about 0.5 kg (1 lb) a week</dt><dd>{r.gain.toLocaleString('en-US')}</dd></div>
            </dl>
            {(below(r.lose) || below(r.loseFast)) && <p className="muted"><small>* Under {r.floor.toLocaleString('en-US')} calories a day is generally not advised without a doctor or dietitian.</small></p>}
            <p className="muted"><small>An estimate using the Mifflin-St Jeor equation. Real needs vary by body and lifestyle. Not medical advice.</small></p>
          </div>
        ) : null}
      </Card>
    </div>
  );
}
