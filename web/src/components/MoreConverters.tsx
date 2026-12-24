'use client';

import { useRef, useState } from 'react';
import { group, parseInBase, toBase } from '@/lib/dev/base';
import { fromMorse, morseTimings, toMorse } from '@/lib/text/morse';
import { STYLES, fancy } from '@/lib/text/fancy';
import { CopyButton } from './Copy';
import { useScreen } from '@/i18n/Screen';

const BASES: number[] = [2, 8, 10, 16];

export function NumberBase() {
  const { s } = useScreen();
  // s('base.2') s('base.8') s('base.10') s('base.16')
  const baseLabel = (b: number) => (b === 2 ? s('base.2') : b === 8 ? s('base.8') : b === 10 ? s('base.10') : s('base.16'));
  const [text, setText] = useState('255');
  const [from, setFrom] = useState(10);
  const [custom, setCustom] = useState('36');
  const parsed = parseInBase(text, from);
  const cb = Number(custom);
  const customOk = Number.isInteger(cb) && cb >= 2 && cb <= 36;
  return (
    <section className="tool-box" aria-label={s('numberBase.aria')}>
      <div className="controls">
        <label className="field"><span>{s('numberBase.number')}</span><input type="text" value={text} onChange={(e) => setText(e.target.value)} data-testid="base-input" spellCheck={false} className="code" /></label>
        <label className="field"><span>{s('numberBase.writtenIn')}</span>
          <select value={from} onChange={(e) => setFrom(Number(e.target.value))} data-testid="base-from">{BASES.map((b) => <option key={b} value={b}>{baseLabel(b)}</option>)}<option value={36}>{s('base.36')}</option></select>
        </label>
      </div>
      {!parsed.ok ? <p className={text.trim() ? 'error' : 'muted'} role="status">{parsed.error}</p> : (
        <dl className="result-list" aria-live="polite" aria-atomic="true">
          {BASES.map((b) => { const v = toBase(parsed.value, b); return <div key={b}><dt>{baseLabel(b)}</dt><dd><code data-testid={`base-${b}`}>{v}</code> <CopyButton value={v} /></dd></div>; })}
          <div><dt>{s('numberBase.another')}</dt><dd>
            <input type="number" min={2} max={36} value={custom} onChange={(e) => setCustom(e.target.value)} aria-label={s('numberBase.customAria')} className="mini-input" data-testid="base-custom-n" />{' '}
            {customOk ? <><code data-testid="base-custom">{toBase(parsed.value, cb)}</code> <CopyButton value={toBase(parsed.value, cb)} /></> : <span className="error">{s('numberBase.range')}</span>}
          </dd></div>
          <div><dt>{s('numberBase.groups')}</dt><dd><code>{group(toBase(parsed.value, 2), 2)}</code></dd></div>
        </dl>
      )}
      <p className="muted"><small>{s('numberBase.note')}</small></p>
    </section>
  );
}

export function MorseCode() {
  const { s } = useScreen();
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
    <section className="tool-box" aria-label={s('morse.aria')}>
      <div className="tabs" role="tablist" aria-label={s('morse.direction')}>{tab('to', s('morse.textToMorse'))}{tab('from', s('morse.morseToText'))}</div>
      <label className="field"><span>{dir === 'to' ? s('morse.yourText') : s('morse.yourMorse')}</span>
        <textarea className="wc-text code" rows={5} value={text} onChange={(e) => setText(e.target.value)} data-testid="morse-input" spellCheck={false} placeholder={dir === 'from' ? '... --- ...' : ''} />
      </label>
      {dir === 'from' && <p className="muted"><small>{s('morse.separate')}</small></p>}
      {error && <p className="error" role="status">{error}</p>}
      {unknown.length > 0 && <p className="muted" role="status" data-testid="morse-unknown">{s('morse.skipped', { chars: unknown.join(' ') })}</p>}
      <label className="field"><span>{s('morse.result')}</span><textarea className="wc-text code" rows={5} readOnly value={out} data-testid="morse-output" /></label>
      <div className="controls">
        <label className="field"><span>{s('morse.speedBefore')}<strong>{wpm}</strong>{s('morse.speedAfter')}</span>
          <input type="range" min={5} max={30} value={wpm} onChange={(e) => setWpm(Number(e.target.value))} aria-label={s('morse.speed')} />
        </label>
      </div>
      <div className="actions">
        <CopyButton value={out} primary />
        <button type="button" className="btn" onClick={play} disabled={!morse.trim()} data-testid="morse-play">{playing ? s('morse.stop') : s('morse.play')}</button>
        <button type="button" className="btn" onClick={() => setText('')} disabled={!text}>{s('common.clear')}</button>
      </div>
    </section>
  );
}

export function FancyText() {
  const { s } = useScreen();
  // s('fancy.style.bold') s('fancy.style.italic') s('fancy.style.bold-italic') s('fancy.style.script') s('fancy.style.bold-script') s('fancy.style.fraktur') s('fancy.style.bold-fraktur') s('fancy.style.double-struck') s('fancy.style.sans') s('fancy.style.sans-bold') s('fancy.style.sans-italic') s('fancy.style.monospace') s('fancy.style.circled') s('fancy.style.squared') s('fancy.style.small-caps') s('fancy.style.upside-down') s('fancy.style.strike') s('fancy.style.underline') s('fancy.style.wide')
  const [text, setText] = useState('Hello ToolLoom');
  return (
    <section className="tool-box" aria-label={s('fancy.aria')}>
      <label className="field"><span>{s('fancy.yourText')}</span><input type="text" value={text} onChange={(e) => setText(e.target.value)} data-testid="fancy-input" /></label>
      <ul className="fancy-list" data-testid="fancy-list">
        {STYLES.map((st) => { const v = fancy(text || 'Your text', st.key); return (
          <li key={st.key}><span className="muted">{s(`fancy.style.${st.key}`)}</span><span className="fancy-out" data-testid={`fancy-${st.key}`}>{v}</span><CopyButton value={v} /></li>
        ); })}
      </ul>
      <p className="muted"><small>{s('fancy.note')}</small></p>
    </section>
  );
}
