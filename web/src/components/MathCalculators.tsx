'use client';

import { useState } from 'react';
import { parseNumbers, stats } from '@/lib/calc/stats';
import { calculate, parseFraction, type Op } from '@/lib/calc/fraction';
import { checkMarkup, fromMargin, fromMarkup, fromPrice } from '@/lib/calc/markup';
import { cagr, checkCagr, futureValue } from '@/lib/finance/cagr';
import { KM_PER_MILE, RACES, checkPace, formatDuration, pace, predictTime } from '@/lib/calc/pace';
import { formatMoney, formatAccountMoney, ACCOUNT_CURRENCIES } from '@/lib/finance/money';
import { Card, Field, num, numOrZero } from './CalcParts';
import { useScreen } from '@/i18n/Screen';

const r6 = (n: number) => String(Math.round(n * 1e6) / 1e6);
const fmt = (n: number, d = 2) => (Number.isFinite(n) ? n.toLocaleString('en-US', { maximumFractionDigits: d, minimumFractionDigits: 0 }) : '-');

export function AverageCalculator() {
  const [text, setText] = useState('12, 15, 15, 18, 22, 30');
  const { s } = useScreen();
  const parsed = parseNumbers(text);
  const st = parsed.ok ? stats(parsed.numbers) : null;
  const errs: Record<string, string> = { 'Type or paste some numbers.': s('error.empty') };
  const parsedError = parsed.ok ? '' : (errs[parsed.error] ?? parsed.error);
  return (
    <div className="calc-grid">
      <Card title={s('numbers.title')}>
        <label className="field"><span>{s('numbers.label')}</span>
          <textarea className="wc-text" rows={7} value={text} onChange={(e) => setText(e.target.value)} data-testid="avg-input" spellCheck={false} />
        </label>
        {!parsed.ok && <p className={text.trim() ? 'error' : 'muted'} role="status">{parsedError}</p>}
      </Card>
      <Card title={s('results.title')}>
        {st ? (
          <dl className="result-list" aria-live="polite" aria-atomic="true">
            <div><dt>{s('mean')}</dt><dd data-testid="avg-mean"><strong>{r6(st.mean)}</strong></dd></div>
            <div><dt>{s('median')}</dt><dd data-testid="avg-median">{r6(st.median)}</dd></div>
            <div><dt>{s('mode')}</dt><dd data-testid="avg-mode">{st.modes.length ? st.modes.map(r6).join(', ') : s('mode.none')}</dd></div>
            <div><dt>{s('range')}</dt><dd data-testid="avg-range">{r6(st.range)} ({s('range.fromTo', { min: r6(st.min), max: r6(st.max) })})</dd></div>
            <div><dt>{s('countSum')}</dt><dd data-testid="avg-sum">{s('countSum.value', { count: st.count.toLocaleString('en-US'), sum: r6(st.sum) })}</dd></div>
            <div><dt>{s('sdPop')}</dt><dd data-testid="avg-sd">{r6(st.stdDev)}</dd></div>
            <div><dt>{s('sdSample')}</dt><dd data-testid="avg-ssd">{st.sampleStdDev === null ? s('sd.needTwo') : r6(st.sampleStdDev)}</dd></div>
            <div><dt>{s('variance')}</dt><dd>{r6(st.variance)} / {st.sampleVariance === null ? '-' : r6(st.sampleVariance)}</dd></div>
          </dl>
        ) : <p className="muted">{s('results.empty')}</p>}
      </Card>
    </div>
  );
}

export function FractionCalculator() {
  const [a, setA] = useState('1 1/2');
  const [b, setB] = useState('3/4');
  const [op, setOp] = useState<Op>('+');
  const { s } = useScreen();
  const errs: Record<string, string> = {
    'Enter a number or fraction.': s('error.enter'),
    'A fraction cannot have 0 on the bottom.': s('error.zeroBottom'),
    'Use at most 9 digits after the decimal point.': s('error.digits'),
    'You cannot divide by zero.': s('error.divZero'),
    'The numbers are too large for this calculator.': s('error.tooLarge'),
  };
  const tr = (e: string) => errs[e] ?? e;
  const pa = parseFraction(a), pb = parseFraction(b);
  const res = pa.ok && pb.ok ? calculate(pa.value, op, pb.value) : null;
  const err = !pa.ok ? s('error.first', { error: tr(pa.error) }) : !pb.ok ? s('error.second', { error: tr(pb.error) }) : res && !res.ok ? tr(res.error) : '';
  return (
    <div className="calc-grid">
      <Card title={s('fractions.title')}>
        <div className="controls">
          <label className="field"><span>{s('first')}</span><input type="text" value={a} onChange={(e) => setA(e.target.value)} data-testid="fr-a" spellCheck={false} /></label>
          <label className="field"><span>{s('operation')}</span>
            <select value={op} onChange={(e) => setOp(e.target.value as Op)} data-testid="fr-op">{(['+', '-', '×', '÷'] as Op[]).map((o) => <option key={o}>{o}</option>)}</select>
          </label>
          <label className="field"><span>{s('second')}</span><input type="text" value={b} onChange={(e) => setB(e.target.value)} data-testid="fr-b" spellCheck={false} /></label>
        </div>
        <p className="muted"><small>{s('hint')}</small></p>
      </Card>
      <Card title={s('answer.title')}>
        {err ? <p className="error" role="status">{err}</p> : res && res.ok ? (
          <dl className="result-list" aria-live="polite" aria-atomic="true">
            <div><dt>{s('fraction')}</dt><dd data-testid="fr-result"><strong>{res.fraction}</strong></dd></div>
            {res.mixed && <div><dt>{s('mixed')}</dt><dd data-testid="fr-mixed">{res.mixed}</dd></div>}
            <div><dt>{s('decimal')}</dt><dd data-testid="fr-decimal">{r6(res.decimal)}</dd></div>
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
  const { s, locale } = useScreen();
  const [currency,setCurrency] = useState('');
  const money = (value:number)=>currency?formatAccountMoney(value,locale,currency):formatMoney(value);
  const labels = { markup: [s('cost'), s('markupPct')], price: [s('cost'), s('sellingPrice')], margin: [s('sellingPrice'), s('marginWant')] }[mode];
  const errs: Record<string, string> = {
    'The margin must be under 100%.': s('error.marginUnder'),
    'The markup must be above -100%.': s('error.markupAbove'),
    'The selling price must be more than 0.': s('error.priceMore'),
    'The cost must be more than 0.': s('error.costMore'),
  };
  const a = num(x), b = num(y);
  const checked = a === null || b === null ? '' : checkMarkup(mode, a, b);
  const error = a === null || b === null ? s('error.both') : (errs[checked] ?? checked);
  const r = error ? null : mode === 'markup' ? fromMarkup(a!, b!) : mode === 'price' ? fromPrice(a!, b!) : fromMargin(a!, b!);
  return (
    <div className="calc-grid">
      <Card title={s('know.title')}>
        <div className="tabs" role="tablist" aria-label={s('know.aria')}>
          {([['markup', s('tab.markup')], ['price', s('tab.price')], ['margin', s('tab.margin')]] as const).map(([m, label]) => (
            <button key={m} role="tab" aria-selected={mode === m} className={`tab${mode === m ? ' tab-active' : ''}`} onClick={() => setMode(m)}>{label}</button>
          ))}
        </div>
        <div className="controls"><label className="field"><span>{s('forex.currency')}</span><select value={currency} onChange={event=>setCurrency(event.target.value)}><option value="">{s('loan.currencyDefault')}</option>{ACCOUNT_CURRENCIES.map(code=><option key={code}>{code}</option>)}</select></label><Field label={labels[0]} value={x} onChange={setX} /><Field label={labels[1]} value={y} onChange={setY} /></div>
      </Card>
      <Card title={s('result.title')}>
        {error && a !== null && b !== null ? <p className="error" role="status">{error}</p> : r ? (
          <dl className="result-list" aria-live="polite" aria-atomic="true">
            <div><dt>{s('sellingPrice')}</dt><dd data-testid="mk-price"><strong>{money(r.price)}</strong></dd></div>
            <div><dt>{s('cost')}</dt><dd data-testid="mk-cost">{money(r.cost)}</dd></div>
            <div><dt>{s('profit')}</dt><dd data-testid="mk-profit">{money(r.profit)}</dd></div>
            <div><dt>{s('markupDef')}</dt><dd data-testid="mk-markup">{fmt(r.markup, 2)}%</dd></div>
            <div><dt>{s('marginDef')}</dt><dd data-testid="mk-margin">{fmt(r.margin, 2)}%</dd></div>
          </dl>
        ) : <p className="muted">{s('error.both')}</p>}
        <p className="muted"><small>{s('note')}</small></p>
      </Card>
    </div>
  );
}

export function CagrCalculator() {
  const [start, setStart] = useState('10000');
  const [end, setEnd] = useState('18000');
  const [years, setYears] = useState('5');
  const { s, locale } = useScreen();
  const [currency, setCurrency] = useState('USD');
  const [months, setMonths] = useState('0');
  const errs: Record<string, string> = {
    'The starting value must be more than 0.': s('error.start'),
    'The ending value cannot be negative.': s('error.end'),
    'The number of years must be more than 0.': s('error.years'),
  };
  const sv = num(start), e = num(end), yearNumber = num(years), extraMonths = numOrZero(months);
  const y = yearNumber !== null && extraMonths !== null && yearNumber >= 0 && extraMonths >= 0 && extraMonths <= 11 && Number.isInteger(extraMonths) ? yearNumber + extraMonths / 12 : null;
  const checked = sv === null || e === null || y === null ? '' : checkCagr(sv, e, y);
  const error = sv === null || e === null || y === null ? s('error.all') : (errs[checked] ?? checked);
  const r = error ? null : cagr(sv!, e!, y!);
  return (
    <div className="calc-grid">
      <Card title={s('investment.title')}>
        <div className="controls"><label className="field"><span>{s('forex.currency')}</span><select value={currency} onChange={event => setCurrency(event.target.value)}>{ACCOUNT_CURRENCIES.map(code => <option key={code}>{code}</option>)}</select></label><Field label={s('startValue')} value={start} onChange={setStart} /><Field label={s('endValue')} value={end} onChange={setEnd} /><Field label={s('years')} value={years} onChange={setYears} /><Field label={s('deposit.months')} value={months} onChange={setMonths}/></div>
      </Card>
      <Card title={s('growth.title')}>
        {error && sv !== null && e !== null && y !== null ? <p className="error" role="status">{error}</p> : r ? (
          <div role="status" aria-live="polite">
            <p className="muted">{s('rate.title')}</p>
            <p className="big-result" data-testid="cagr-rate">{fmt(r.rate, 2)}%</p>
            <dl className="result-list">
              <div><dt>{s('totalGrowth')}</dt><dd data-testid="cagr-total">{fmt(r.totalGrowth, 2)}%</dd></div>
              <div><dt>{s('gain')}</dt><dd>{formatAccountMoney(r.gain, locale, currency)}</dd></div>
              <div><dt>{s('check')}</dt><dd>{formatAccountMoney(futureValue(sv!, r.rate, y!), locale, currency)}</dd></div>
            </dl>
          </div>
        ) : <p className="muted">{s('empty')}</p>}
        <p className="muted"><small>{s('note')}</small></p>
      </Card>
    </div>
  );
}

export function PaceCalculator() {
  const { s } = useScreen();
  const [unit, setUnit] = useState<'km' | 'mi'>('km');
  const [dist, setDist] = useState('10');
  const [h, setH] = useState('0');
  const [m, setM] = useState('50');
  const [sec, setSec] = useState('0');
  const d = num(dist), hh = num(h) ?? 0, mm = num(m) ?? 0, ss = num(sec) ?? 0;
  const seconds = hh * 3600 + mm * 60 + ss;
  const km = d === null ? NaN : unit === 'km' ? d : d * KM_PER_MILE;
  const errs: Record<string, string> = {
    'Enter a distance greater than 0.': s('error.distance'),
    'Enter a time greater than 0.': s('error.time'),
    'Enter a distance of 1,000 or less.': s('error.max'),
  };
  const raceNames: Record<string, string> = { '5K': s('race.5k'), '10K': s('race.10k'), 'Half marathon': s('race.half'), Marathon: s('race.marathon') };
  const checked = checkPace(km, seconds);
  const error = errs[checked] ?? checked;
  const r = error ? null : pace(km, seconds);
  return (
    <div className="calc-grid">
      <Card title={s('run.title')}>
        <div className="tabs" role="tablist" aria-label={s('unit.aria')}>
          {(['km', 'mi'] as const).map((u) => <button key={u} role="tab" aria-selected={unit === u} className={`tab${unit === u ? ' tab-active' : ''}`} onClick={() => setUnit(u)}>{u === 'km' ? s('unit.km') : s('unit.mi')}</button>)}
        </div>
        <div className="controls">
          <Field label={s('distance', { unit })} value={dist} onChange={setDist} />
          <Field label={s('hours')} value={h} onChange={setH} /><Field label={s('minutes')} value={m} onChange={setM} /><Field label={s('seconds')} value={sec} onChange={setSec} />
        </div>
        <div className="actions" role="group" aria-label={s('quick.aria')}>
          {RACES.map((x) => <button key={x.label} type="button" className="btn" onClick={() => { setUnit('km'); setDist(String(x.km)); }}>{raceNames[x.label] ?? x.label}</button>)}
        </div>
      </Card>
      <Card title={s('pace.title')}>
        {error ? <p className="error" role="status">{error}</p> : r ? (
          <div role="status" aria-live="polite">
            <p className="big-result" data-testid="pace-km">{formatDuration(r.perKm)} <small>{s('perKm')}</small></p>
            <dl className="result-list">
              <div><dt>{s('perMile')}</dt><dd data-testid="pace-mi">{formatDuration(r.perMile)}</dd></div>
              <div><dt>{s('speed')}</dt><dd data-testid="pace-speed">{s('speed.value', { kmh: fmt(r.kmh, 2), mph: fmt(r.mph, 2) })}</dd></div>
            </dl>
            <h3>{s('estimates')}</h3>
            <dl className="result-list" data-testid="pace-predict">
              {RACES.map((x) => <div key={x.label}><dt>{raceNames[x.label] ?? x.label}</dt><dd>{formatDuration(predictTime(seconds, km, x.km))}</dd></div>)}
            </dl>
            <p className="muted"><small>{s('note')}</small></p>
          </div>
        ) : null}
      </Card>
    </div>
  );
}
