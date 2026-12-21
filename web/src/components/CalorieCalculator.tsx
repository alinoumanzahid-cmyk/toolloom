'use client';

import { useState } from 'react';
import { ACTIVITY, calories, checkCalories, type Activity, type Sex } from '@/lib/calc/calories';
import { Card, Field, num } from './CalcParts';
import { useScreen } from '@/i18n/Screen';

const ERROR_KEYS: Record<string, string> = {
  'This calculator is for adults aged 15 to 100.': 'error.age',
  'Enter a weight between 30 and 400 kg (66 to 880 lb).': 'error.weight',
  'Enter a height between 120 and 250 cm (4 ft to 8 ft 2 in).': 'error.height',
};
// s('error.age') s('error.weight') s('error.height') s('activity.sedentary') s('activity.light') s('activity.moderate') s('activity.active') s('activity.extra')

export function CalorieCalculator() {
  const { s } = useScreen();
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
      <Card title={s('aboutYou')}>
        <div className="tabs" role="tablist" aria-label={s('units')}>
          {(['metric', 'imperial'] as const).map((u) => <button key={u} role="tab" aria-selected={units === u} className={`tab${units === u ? ' tab-active' : ''}`} onClick={() => setUnits(u)}>{u === 'metric' ? s('unitsMetric') : s('unitsUs')}</button>)}
        </div>
        <div className="controls">
          <label className="field"><span>{s('sex')}</span>
            <select value={sex} onChange={(e) => setSex(e.target.value as Sex)}><option value="female">{s('female')}</option><option value="male">{s('male')}</option></select>
          </label>
          <Field label={s('age')} value={age} onChange={setAge} />
          <Field label={units === 'metric' ? s('weightKg') : s('weightLb')} value={weight} onChange={setWeight} />
          {units === 'metric' ? <Field label={s('heightCm')} value={height} onChange={setHeight} /> : (<><Field label={s('heightFeet')} value={feet} onChange={setFeet} /><Field label={s('heightInches')} value={inches} onChange={setInches} /></>)}
          <label className="field"><span>{s('activityLevel')}</span>
            <select value={activity} onChange={(e) => setActivity(e.target.value as Activity)}>{ACTIVITY.map((x) => <option key={x.key} value={x.key}>{s(`activity.${x.key}`)}</option>)}</select>
          </label>
        </div>
      </Card>
      <Card title={s('yourDaily')}>
        {error ? <p className="error" role="status">{ERROR_KEYS[error] ? s(ERROR_KEYS[error]) : error}</p> : r ? (
          <div role="status" aria-live="polite">
            <p className="muted">{s('keepWeight')}</p>
            <p className="big-result"><span data-testid="cal-maintain">{r.maintain.toLocaleString('en-US')}</span> <small>{s('caloriesADay')}</small></p>
            <dl className="result-list">
              <div><dt>{s('bmr')}</dt><dd data-testid="cal-bmr">{r.bmr.toLocaleString('en-US')}</dd></div>
              <div><dt>{s('loseSlow')}</dt><dd>{r.loseSlow.toLocaleString('en-US')}</dd></div>
              <div><dt>{s('lose')}</dt><dd data-testid="cal-lose">{r.lose.toLocaleString('en-US')}{below(r.lose) && ' *'}</dd></div>
              <div><dt>{s('loseFast')}</dt><dd>{r.loseFast.toLocaleString('en-US')}{below(r.loseFast) && ' *'}</dd></div>
              <div><dt>{s('gain')}</dt><dd>{r.gain.toLocaleString('en-US')}</dd></div>
            </dl>
            {(below(r.lose) || below(r.loseFast)) && <p className="muted"><small>{s('floorNote', { n: r.floor.toLocaleString('en-US') })}</small></p>}
            <p className="muted"><small>{s('disclaimer')}</small></p>
          </div>
        ) : null}
      </Card>
    </div>
  );
}
