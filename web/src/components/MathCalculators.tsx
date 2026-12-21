'use client';

import { useState } from 'react';
import { parseNumbers, stats } from '@/lib/calc/stats';
import { calculate, parseFraction, type Op } from '@/lib/calc/fraction';
import { checkMarkup, fromMargin, fromMarkup, fromPrice } from '@/lib/calc/markup';
import { cagr, checkCagr, futureValue } from '@/lib/finance/cagr';
import { KM_PER_MILE, RACES, checkPace, formatDuration, pace, predictTime } from '@/lib/calc/pace';
import { formatMoney } from '@/lib/finance/money';
import { Card, Field, num } from './CalcParts';

const r6 = (n: number) => String(Math.round(n * 1e6) / 1e6);
const fmt = (n: number, d = 2) => (Number.isFinite(n) ? n.toLocaleString('en-US', { maximumFractionDigits: d, minimumFractionDigits: 0 }) : '-');

export function AverageCalculator() {
  const [text, setText] = useState('12, 15, 15, 18, 22, 30');
  const p = parseNumbers(text);
  const s = p.ok ? stats(p.numbers) : null;
  return (
    <div className="calc-grid">
      <Card title="Your numbers">
        <label className="field"><span>Numbers, separated by commas, spaces or new lines</span>
          <textarea className="wc-text" rows={7} value={text} onChange={(e) => setText(e.target.value)} data-testid="avg-input" spellCheck={false} />
        </label>
        {!p.ok && <p className={text.trim() ? 'error' : 'muted'} role="status">{p.error}</p>}
      </Card>
      <Card title="Results">
        {s ? (
          <dl className="result-list" role="status" aria-live="polite">
            <div><dt>Mean (average)</dt><dd data-testid="avg-mean"><strong>{r6(s.mean)}</strong></dd></div>
            <div><dt>Median</dt><dd data-testid="avg-median">{r6(s.median)}</dd></div>
            <div><dt>Mode</dt><dd data-testid="avg-mode">{s.modes.length ? s.modes.map(r6).join(', ') : 'None (no number repeats)'}</dd></div>
            <div><dt>Range</dt><dd data-testid="avg-range">{r6(s.range)} ({r6(s.min)} to {r6(s.max)})</dd></div>
            <div><dt>Count and sum</dt><dd data-testid="avg-sum">{s.count.toLocaleString('en-US')} numbers, sum {r6(s.sum)}</dd></div>
            <div><dt>Standard deviation (population)</dt><dd data-testid="avg-sd">{r6(s.stdDev)}</dd></div>
            <div><dt>Standard deviation (sample)</dt><dd data-testid="avg-ssd">{s.sampleStdDev === null ? 'Needs at least 2 numbers' : r6(s.sampleStdDev)}</dd></div>
            <div><dt>Variance (population / sample)</dt><dd>{r6(s.variance)} / {s.sampleVariance === null ? '-' : r6(s.sampleVariance)}</dd></div>
          </dl>
        ) : <p className="muted">Enter some numbers to see the results.</p>}
      </Card>
    </div>
  );
}

export function FractionCalculator() {
  const [a, setA] = useState('1 1/2');
  const [b, setB] = useState('3/4');
  const [op, setOp] = useState<Op>('+');
  const pa = parseFraction(a), pb = parseFraction(b);
  const res = pa.ok && pb.ok ? calculate(pa.value, op, pb.value) : null;
  const err = !pa.ok ? `First number: ${pa.error}` : !pb.ok ? `Second number: ${pb.error}` : res && !res.ok ? res.error : '';
  return (
    <div className="calc-grid">
      <Card title="Your fractions">
        <div className="controls">
          <label className="field"><span>First number</span><input type="text" value={a} onChange={(e) => setA(e.target.value)} data-testid="fr-a" spellCheck={false} /></label>
          <label className="field"><span>Operation</span>
            <select value={op} onChange={(e) => setOp(e.target.value as Op)} data-testid="fr-op">{(['+', '-', '×', '÷'] as Op[]).map((o) => <option key={o}>{o}</option>)}</select>
          </label>
          <label className="field"><span>Second number</span><input type="text" value={b} onChange={(e) => setB(e.target.value)} data-testid="fr-b" spellCheck={false} /></label>
        </div>
        <p className="muted"><small>Write 3/4, a mixed number like 1 1/2, a whole number or a decimal like 0.75.</small></p>
      </Card>
      <Card title="Answer">
        {err ? <p className="error" role="status">{err}</p> : res && res.ok ? (
          <dl className="result-list" role="status" aria-live="polite">
            <div><dt>Fraction</dt><dd data-testid="fr-result"><strong>{res.fraction}</strong></dd></div>
            {res.mixed && <div><dt>Mixed number</dt><dd data-testid="fr-mixed">{res.mixed}</dd></div>}
            <div><dt>Decimal</dt><dd data-testid="fr-decimal">{r6(res.decimal)}</dd></div>
          </dl>
        ) : null}
      </Card>
    </div>
  );
}

export function MarkupCalculator() {
  const [mode, setMode] = useState<'markup' | 'price' | 'margin'>('markup');
  const [x, setX] = useState('50');
  const [y, setY] = useState('40');
  const labels = { markup: ['Cost', 'Markup (%)'], price: ['Cost', 'Selling price'], margin: ['Selling price', 'Margin you want (%)'] }[mode];
  const a = num(x), b = num(y);
  const error = a === null || b === null ? 'Enter both numbers.' : checkMarkup(mode, a, b);
  const r = error ? null : mode === 'markup' ? fromMarkup(a!, b!) : mode === 'price' ? fromPrice(a!, b!) : fromMargin(a!, b!);
  return (
    <div className="calc-grid">
      <Card title="What do you know?">
        <div className="tabs" role="tablist" aria-label="What to work out">
          {([['markup', 'Cost and markup'], ['price', 'Cost and price'], ['margin', 'Price and margin']] as const).map(([m, label]) => (
            <button key={m} role="tab" aria-selected={mode === m} className={`tab${mode === m ? ' tab-active' : ''}`} onClick={() => setMode(m)}>{label}</button>
          ))}
        </div>
        <div className="controls"><Field label={labels[0]} value={x} onChange={setX} /><Field label={labels[1]} value={y} onChange={setY} /></div>
      </Card>
      <Card title="Result">
        {error && a !== null && b !== null ? <p className="error" role="status">{error}</p> : r ? (
          <dl className="result-list" role="status" aria-live="polite">
            <div><dt>Selling price</dt><dd data-testid="mk-price"><strong>{formatMoney(r.price)}</strong></dd></div>
            <div><dt>Cost</dt><dd data-testid="mk-cost">{formatMoney(r.cost)}</dd></div>
            <div><dt>Profit</dt><dd data-testid="mk-profit">{formatMoney(r.profit)}</dd></div>
            <div><dt>Markup (profit on cost)</dt><dd data-testid="mk-markup">{fmt(r.markup, 2)}%</dd></div>
            <div><dt>Margin (profit on price)</dt><dd data-testid="mk-margin">{fmt(r.margin, 2)}%</dd></div>
          </dl>
        ) : <p className="muted">Enter both numbers.</p>}
        <p className="muted"><small>Markup is profit divided by cost. Margin is profit divided by the selling price, so it is always lower.</small></p>
      </Card>
    </div>
  );
}

export function CagrCalculator() {
  const [start, setStart] = useState('10000');
  const [end, setEnd] = useState('18000');
  const [years, setYears] = useState('5');
  const s = num(start), e = num(end), y = num(years);
  const error = s === null || e === null || y === null ? 'Enter all three numbers.' : checkCagr(s, e, y);
  const r = error ? null : cagr(s!, e!, y!);
  return (
    <div className="calc-grid">
      <Card title="Your investment">
        <div className="controls"><Field label="Starting value" value={start} onChange={setStart} /><Field label="Ending value" value={end} onChange={setEnd} /><Field label="Number of years" value={years} onChange={setYears} /></div>
      </Card>
      <Card title="Growth rate">
        {error && s !== null && e !== null && y !== null ? <p className="error" role="status">{error}</p> : r ? (
          <div role="status" aria-live="polite">
            <p className="muted">Compound annual growth rate</p>
            <p className="big-result" data-testid="cagr-rate">{fmt(r.rate, 2)}%</p>
            <dl className="result-list">
              <div><dt>Total growth</dt><dd data-testid="cagr-total">{fmt(r.totalGrowth, 2)}%</dd></div>
              <div><dt>Gain</dt><dd>{formatMoney(r.gain)}</dd></div>
              <div><dt>Check: start grown at that rate</dt><dd>{formatMoney(futureValue(s!, r.rate, y!))}</dd></div>
            </dl>
          </div>
        ) : <p className="muted">Enter your numbers.</p>}
        <p className="muted"><small>CAGR is the steady yearly rate that would take you from the start to the end value. Real returns go up and down. It does not predict the future.</small></p>
      </Card>
    </div>
  );
}

export function PaceCalculator() {
  const [unit, setUnit] = useState<'km' | 'mi'>('km');
  const [dist, setDist] = useState('10');
  const [h, setH] = useState('0');
  const [m, setM] = useState('50');
  const [s, setS] = useState('0');
  const d = num(dist), hh = num(h) ?? 0, mm = num(m) ?? 0, ss = num(s) ?? 0;
  const seconds = hh * 3600 + mm * 60 + ss;
  const km = d === null ? NaN : unit === 'km' ? d : d * KM_PER_MILE;
  const error = checkPace(km, seconds);
  const r = error ? null : pace(km, seconds);
  return (
    <div className="calc-grid">
      <Card title="Your run">
        <div className="tabs" role="tablist" aria-label="Distance unit">
          {(['km', 'mi'] as const).map((u) => <button key={u} role="tab" aria-selected={unit === u} className={`tab${unit === u ? ' tab-active' : ''}`} onClick={() => setUnit(u)}>{u === 'km' ? 'Kilometres' : 'Miles'}</button>)}
        </div>
        <div className="controls">
          <Field label={`Distance (${unit})`} value={dist} onChange={setDist} />
          <Field label="Hours" value={h} onChange={setH} /><Field label="Minutes" value={m} onChange={setM} /><Field label="Seconds" value={s} onChange={setS} />
        </div>
        <div className="actions" role="group" aria-label="Quick distances">
          {RACES.map((x) => <button key={x.label} type="button" className="btn" onClick={() => { setUnit('km'); setDist(String(x.km)); }}>{x.label}</button>)}
        </div>
      </Card>
      <Card title="Pace and speed">
        {error ? <p className="error" role="status">{error}</p> : r ? (
          <div role="status" aria-live="polite">
            <p className="big-result" data-testid="pace-km">{formatDuration(r.perKm)} <small>per km</small></p>
            <dl className="result-list">
              <div><dt>Pace per mile</dt><dd data-testid="pace-mi">{formatDuration(r.perMile)}</dd></div>
              <div><dt>Speed</dt><dd data-testid="pace-speed">{fmt(r.kmh, 2)} km/h ({fmt(r.mph, 2)} mph)</dd></div>
            </dl>
            <h3>Estimated times at other distances</h3>
            <dl className="result-list" data-testid="pace-predict">
              {RACES.map((x) => <div key={x.label}><dt>{x.label}</dt><dd>{formatDuration(predictTime(seconds, km, x.km))}</dd></div>)}
            </dl>
            <p className="muted"><small>Predictions use Riegel&apos;s formula, which slows your pace a little as the distance grows. They are estimates and assume you train for the longer distance.</small></p>
          </div>
        ) : null}
      </Card>
    </div>
  );
}
