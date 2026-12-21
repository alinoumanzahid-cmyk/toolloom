'use client';

import { useState } from 'react';
import { CURRENCIES, amountToWords, numberToWords } from '@/lib/text/numwords';
import { convertRoman } from '@/lib/text/roman';
import { BASES, decodeText, encodeText, type Base } from '@/lib/text/binary';
import { slugify } from '@/lib/text/slug';
import { CopyButton } from './Copy';
import { useScreen } from '@/i18n/Screen';

export function NumberToWords() {
  const { s } = useScreen();
  const [value, setValue] = useState('1234.56');
  const [mode, setMode] = useState<'number' | 'amount'>('number');
  const [cur, setCur] = useState<keyof typeof CURRENCIES>('USD');
  const [british, setBritish] = useState(false);
  const r = mode === 'number' ? numberToWords(value, { british }) : amountToWords(value, CURRENCIES[cur], { british });
  const out = r.ok ? r.words : '';
  const cap = out ? out.charAt(0).toUpperCase() + out.slice(1) : '';
  const errKeys: Record<string, string> = {
    'Type a number to see it in words.': 'error.typeNumber',
    'Use digits only, with an optional minus sign and decimal point.': 'error.digitsOnly',
    'This tool goes up to 999 quadrillion (18 digits).': 'error.limit',
    'Use at most 15 digits after the decimal point.': 'error.decimals15',
    'Type an amount to see it in words.': 'error.typeAmount',
    'Use digits with at most two decimal places, and no minus sign.': 'error.amountFormat',
  };
  // s('error.typeNumber') s('error.digitsOnly') s('error.limit') s('error.decimals15') s('error.typeAmount') s('error.amountFormat')
  const errText = r.ok ? '' : errKeys[r.error] ? s(errKeys[r.error]) : r.error;

  return (
    <section className="tool-box" aria-label={s('numberToWords.aria')}>
      <div className="tabs" role="tablist" aria-label={s('style')}>
        <button role="tab" aria-selected={mode === 'number'} className={`tab${mode === 'number' ? ' tab-active' : ''}`} onClick={() => setMode('number')}>{s('tab.number')}</button>
        <button role="tab" aria-selected={mode === 'amount'} className={`tab${mode === 'amount' ? ' tab-active' : ''}`} onClick={() => setMode('amount')}>{s('tab.money')}</button>
      </div>
      <div className="controls">
        <label className="field"><span>{mode === 'number' ? s('field.number') : s('field.amount')}</span>
          <input type="text" inputMode="decimal" value={value} onChange={(e) => setValue(e.target.value)} data-testid="words-input" spellCheck={false} />
        </label>
        {mode === 'amount' && (
          <label className="field"><span>{s('field.currency')}</span>
            <select value={cur} onChange={(e) => setCur(e.target.value as keyof typeof CURRENCIES)}>{Object.keys(CURRENCIES).map((c) => <option key={c}>{c}</option>)}</select>
          </label>
        )}
      </div>
      <label className="check"><input type="checkbox" checked={british} onChange={(e) => setBritish(e.target.checked)} /> {s('british')}</label>
      {r.ok ? <p className="big-result words" data-testid="words-out" role="status" aria-live="polite">{cap}</p> : <p className={value.trim() ? 'error' : 'muted'} role="status">{errText}</p>}
      <div className="actions"><CopyButton value={cap} primary /></div>
    </section>
  );
}

export function RomanNumerals() {
  const { s } = useScreen();
  const [value, setValue] = useState('2026');
  const r = convertRoman(value);
  const romanErrKeys: Record<string, string> = {
    'Type a number from 1 to 3999, or a Roman numeral such as XIV.': 'roman.error.empty',
    'Roman numerals here run from 1 to 3999.': 'roman.error.range',
    'That is not a valid Roman numeral. Use I, V, X, L, C, D and M in the standard form, such as XIV.': 'roman.error.invalid',
  };
  // s('roman.error.empty') s('roman.error.range') s('roman.error.invalid')
  const romanErr = r.ok ? '' : romanErrKeys[r.error] ? s(romanErrKeys[r.error]) : r.error;
  return (
    <section className="tool-box" aria-label={s('roman.aria')}>
      <label className="field"><span>{s('roman.field')}</span>
        <input type="text" value={value} onChange={(e) => setValue(e.target.value)} data-testid="roman-input" spellCheck={false} autoCapitalize="characters" />
      </label>
      {r.ok ? (
        <div role="status" aria-live="polite">
          <p className="muted">{r.direction === 'to-roman' ? s('roman.toRoman') : s('roman.toNumber')}</p>
          <p className="big-result" data-testid="roman-out">{r.value}</p>
        </div>
      ) : <p className={value.trim() ? 'error' : 'muted'} role="status">{romanErr}</p>}
      <div className="actions"><CopyButton value={r.ok ? r.value : ''} primary /></div>
    </section>
  );
}

export function TextBinary() {
  const { s } = useScreen();
  const [dir, setDir] = useState<'encode' | 'decode'>('encode');
  const [base, setBase] = useState<Base>(2);
  const [text, setText] = useState('Hello');
  let out = '', error = '';
  if (dir === 'encode') out = encodeText(text, base);
  else { const r = decodeText(text, base); if (r.ok) out = r.text; else error = r.error; }
  const baseLabel = (b: { base: Base; label: string }) => (({ 2: s('baseBinary'), 16: s('baseHex'), 10: s('baseDecimal'), 8: s('baseOctal') } as Record<number, string>)[b.base] ?? b.label);
  // s('baseBinary') s('baseHex') s('baseDecimal') s('baseOctal')
  const errText = (e: string) => {
    let m;
    if ((m = /^Without spaces, the length must be a multiple of (\d+) digits\.$/.exec(e))) return s('error.multiple', { size: m[1] });
    if ((m = /^"(.*)" is not valid (\w+)\.$/.exec(e))) { const b = BASES.find((x) => x.label.toLowerCase() === m![2]); return s('error.invalid', { token: m[1], base: b ? baseLabel(b).toLowerCase() : m[2] }); }
    if ((m = /^"(.*)" is larger than one byte \(255\)\.$/.exec(e))) return s('error.tooLarge', { token: m[1] });
    if (e === 'Those bytes are not valid UTF-8 text.') return s('error.notUtf8');
    return e;
  };
  const tab = (d: 'encode' | 'decode', label: string) => (
    <button role="tab" aria-selected={dir === d} className={`tab${dir === d ? ' tab-active' : ''}`} onClick={() => { setDir(d); setText(''); }}>{label}</button>
  );

  return (
    <section className="tool-box" aria-label={s('aria')}>
      <div className="tabs" role="tablist" aria-label={s('direction')}>{tab('encode', s('textToCode'))}{tab('decode', s('codeToText'))}</div>
      <label className="field"><span>{s('base')}</span>
        <select value={base} onChange={(e) => setBase(Number(e.target.value) as Base)}>{BASES.map((b) => <option key={b.base} value={b.base}>{baseLabel(b)}</option>)}</select>
      </label>
      <label className="field"><span>{dir === 'encode' ? s('yourText') : s('yourCode')}</span>
        <textarea className="wc-text code" rows={5} value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} data-testid="bin-input" />
      </label>
      {error && <p className="error" role="status">{errText(error)}</p>}
      <label className="field"><span>{s('result')}</span>
        <textarea className="wc-text code" rows={5} readOnly value={out} data-testid="bin-out" />
      </label>
      <div className="actions"><CopyButton value={out} primary /><button type="button" className="btn" onClick={() => setText('')} disabled={!text}>{s('common.clear')}</button></div>
    </section>
  );
}

export function SlugGenerator() {
  const { s } = useScreen();
  const [text, setText] = useState('How to Make the Perfect Cup of Coffee: A Beginner’s Guide');
  const [sep, setSep] = useState<'-' | '_'>('-');
  const [lower, setLower] = useState(true);
  const [stop, setStop] = useState(false);
  const [max, setMax] = useState('');
  const m = Number(max);
  const out = slugify(text, { separator: sep, lowercase: lower, removeStopWords: stop, maxLength: Number.isInteger(m) && m > 0 ? m : undefined });
  return (
    <section className="tool-box" aria-label={s('aria')}>
      <label className="field"><span>{s('yourText')}</span>
        <textarea className="wc-text" rows={3} value={text} onChange={(e) => setText(e.target.value)} data-testid="slug-input" />
      </label>
      <div className="controls">
        <label className="field"><span>{s('separator')}</span>
          <select value={sep} onChange={(e) => setSep(e.target.value as '-' | '_')}><option value="-">{s('dash')}</option><option value="_">{s('underscore')}</option></select>
        </label>
        <label className="field"><span>{s('longest')} <small className="muted">{s('optional')}</small></span>
          <input type="number" min={1} value={max} onChange={(e) => setMax(e.target.value)} />
        </label>
      </div>
      <label className="check"><input type="checkbox" checked={lower} onChange={(e) => setLower(e.target.checked)} /> {s('lower')}</label>
      <label className="check"><input type="checkbox" checked={stop} onChange={(e) => setStop(e.target.checked)} /> {s('stopWords')}</label>
      <label className="field"><span>{s('yourSlug')}</span>
        <input type="text" readOnly value={out} className="code" data-testid="slug-out" />
      </label>
      <div className="actions"><CopyButton value={out} primary /></div>
    </section>
  );
}
