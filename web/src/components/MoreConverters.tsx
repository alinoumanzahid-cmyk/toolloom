'use client';

import { useRef, useState } from 'react';
import { group, parseInBase, toBase } from '@/lib/dev/base';
import { fromMorse, morseTimings, toMorse } from '@/lib/text/morse';
import { STYLES, fancy } from '@/lib/text/fancy';
import { CopyButton } from './Copy';

const BASES: [number, string][] = [[2, 'Binary (2)'], [8, 'Octal (8)'], [10, 'Decimal (10)'], [16, 'Hexadecimal (16)']];

export function NumberBase() {
  const [text, setText] = useState('255');
  const [from, setFrom] = useState(10);
  const [custom, setCustom] = useState('36');
  const p = parseInBase(text, from);
  const cb = Number(custom);
  const customOk = Number.isInteger(cb) && cb >= 2 && cb <= 36;
  return (
    <section className="tool-box" aria-label="Number base converter">
      <div className="controls">
        <label className="field"><span>Number</span><input type="text" value={text} onChange={(e) => setText(e.target.value)} data-testid="base-input" spellCheck={false} className="code" /></label>
        <label className="field"><span>Written in base</span>
          <select value={from} onChange={(e) => setFrom(Number(e.target.value))} data-testid="base-from">{BASES.map(([b, l]) => <option key={b} value={b}>{l}</option>)}<option value={36}>Base 36</option></select>
        </label>
      </div>
      {!p.ok ? <p className={text.trim() ? 'error' : 'muted'} role="status">{p.error}</p> : (
        <dl className="result-list" role="status" aria-live="polite">
          {BASES.map(([b, l]) => { const v = toBase(p.value, b); return <div key={b}><dt>{l}</dt><dd><code data-testid={`base-${b}`}>{v}</code> <CopyButton value={v} /></dd></div>; })}
          <div><dt>Another base</dt><dd>
            <input type="number" min={2} max={36} value={custom} onChange={(e) => setCustom(e.target.value)} aria-label="Custom base" className="mini-input" data-testid="base-custom-n" />{' '}
            {customOk ? <><code data-testid="base-custom">{toBase(p.value, cb)}</code> <CopyButton value={toBase(p.value, cb)} /></> : <span className="error">Use 2 to 36.</span>}
          </dd></div>
          <div><dt>Binary, in groups</dt><dd><code>{group(toBase(p.value, 2), 2)}</code></dd></div>
        </dl>
      )}
      <p className="muted"><small>Works with very large whole numbers. Letters a to z stand for digits 10 to 35. Prefixes 0x, 0b and 0o and a minus sign are fine.</small></p>
    </section>
  );
}

export function MorseCode() {
  const [dir, setDir] = useState<'to' | 'from'>('to');
  const [text, setText] = useState('SOS Help');
  const [wpm, setWpm] = useState(15);
  const [playing, setPlaying] = useState(false);
  const stop = useRef<(() => void) | null>(null);
  let out = '', error = '', unknown: string[] = [];
  if (dir === 'to') { const r = toMorse(text); out = r.text; unknown = r.unknown; }
  else { const r = fromMorse(text); if (r.ok) out = r.text; else error = r.error; }
  const morse = dir === 'to' ? out : text;

  const play = async () => {
    if (playing) { stop.current?.(); return; }
    const beeps = morseTimings(morse, wpm);
    if (!beeps.length) return;
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.frequency.value = 600; osc.connect(gain); gain.connect(ctx.destination); gain.gain.value = 0; osc.start();
    let t = ctx.currentTime + 0.05;
    for (const b of beeps) { gain.gain.setValueAtTime(b.on ? 0.3 : 0, t); t += b.ms / 1000; }
    gain.gain.setValueAtTime(0, t);
    setPlaying(true);
    const end = setTimeout(() => { osc.stop(); void ctx.close(); setPlaying(false); stop.current = null; }, (t - ctx.currentTime) * 1000 + 100);
    stop.current = () => { clearTimeout(end); osc.stop(); void ctx.close(); setPlaying(false); stop.current = null; };
  };

  const tab = (d: 'to' | 'from', label: string) => <button role="tab" aria-selected={dir === d} className={`tab${dir === d ? ' tab-active' : ''}`} onClick={() => { setDir(d); setText(''); stop.current?.(); }}>{label}</button>;
  return (
    <section className="tool-box" aria-label="Morse code translator">
      <div className="tabs" role="tablist" aria-label="Direction">{tab('to', 'Text to Morse')}{tab('from', 'Morse to text')}</div>
      <label className="field"><span>{dir === 'to' ? 'Your text' : 'Your Morse code'}</span>
        <textarea className="wc-text code" rows={5} value={text} onChange={(e) => setText(e.target.value)} data-testid="morse-input" spellCheck={false} placeholder={dir === 'from' ? '... --- ...' : ''} />
      </label>
      {dir === 'from' && <p className="muted"><small>Separate letters with a space and words with / or two spaces.</small></p>}
      {error && <p className="error" role="status">{error}</p>}
      {unknown.length > 0 && <p className="muted" role="status" data-testid="morse-unknown">Skipped, because Morse has no code for: {unknown.join(' ')}</p>}
      <label className="field"><span>Result</span><textarea className="wc-text code" rows={5} readOnly value={out} data-testid="morse-output" /></label>
      <div className="controls">
        <label className="field"><span>Playback speed: <strong>{wpm}</strong> words a minute</span>
          <input type="range" min={5} max={30} value={wpm} onChange={(e) => setWpm(Number(e.target.value))} aria-label="Speed" />
        </label>
      </div>
      <div className="actions">
        <CopyButton value={out} primary />
        <button type="button" className="btn" onClick={play} disabled={!morse.trim()} data-testid="morse-play">{playing ? 'Stop' : 'Play sound'}</button>
        <button type="button" className="btn" onClick={() => setText('')} disabled={!text}>Clear</button>
      </div>
    </section>
  );
}

export function FancyText() {
  const [text, setText] = useState('Hello ToolLoom');
  return (
    <section className="tool-box" aria-label="Fancy text generator">
      <label className="field"><span>Your text</span><input type="text" value={text} onChange={(e) => setText(e.target.value)} data-testid="fancy-input" /></label>
      <ul className="fancy-list" data-testid="fancy-list">
        {STYLES.map((s) => { const v = fancy(text || 'Your text', s.key); return (
          <li key={s.key}><span className="muted">{s.label}</span><span className="fancy-out" data-testid={`fancy-${s.key}`}>{v}</span><CopyButton value={v} /></li>
        ); })}
      </ul>
      <p className="muted"><small>These are special Unicode characters, not fonts, so they can be pasted almost anywhere. Screen readers may read them badly, and some apps show empty boxes for a few of them. Use them for fun, not for important information.</small></p>
    </section>
  );
}
