'use client';

import { useEffect, useRef, useState } from 'react';
import { useScreen } from '@/i18n/Screen';
import { durationMs, formatCountdown, formatStopwatch, lapTimes } from '@/lib/dates/clock';

function beep() {
  try {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    [0, 0.35, 0.7].forEach((t) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = 880; o.connect(g); g.connect(ctx.destination);
      g.gain.setValueAtTime(0.25, ctx.currentTime + t); g.gain.setValueAtTime(0, ctx.currentTime + t + 0.25);
      o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + 0.3);
    });
  } catch { /* no sound available */ }
}

const PRESETS: [string, number, number, number][] = [['preset.1min', 0, 1, 0], ['preset.5min', 0, 5, 0], ['preset.10min', 0, 10, 0], ['preset.25min', 0, 25, 0], ['preset.1hour', 1, 0, 0]];
// s('preset.1min') s('preset.5min') s('preset.10min') s('preset.25min') s('preset.1hour')

export function OnlineTimer() {
  const { s } = useScreen();
  const [h, setH] = useState('0');
  const [m, setM] = useState('5');
  const [sec, setSec] = useState('0');
  const [state, setState] = useState<'idle' | 'running' | 'paused' | 'done'>('idle');
  const [left, setLeft] = useState(0);
  const endRef = useRef(0);
  const total = durationMs(Number(h), Number(m), Number(sec));

  useEffect(() => {
    if (state !== 'running') return;
    const id = setInterval(() => {
      const rest = endRef.current - Date.now();
      if (rest <= 0) { setLeft(0); setState('done'); beep(); } else setLeft(rest);
    }, 200);
    return () => clearInterval(id);
  }, [state]);

  useEffect(() => {
    document.title = state === 'running' || state === 'paused' ? `${formatCountdown(left)} · Timer | ToolLoom` : state === 'done' ? 'Time is up! | ToolLoom' : document.title.replace(/^.* · Timer \| /, '');
  }, [state, left]);

  const start = () => { if (total) { endRef.current = Date.now() + total; setLeft(total); setState('running'); } };
  const pause = () => { setLeft(endRef.current - Date.now()); setState('paused'); };
  const resume = () => { endRef.current = Date.now() + left; setState('running'); };
  const reset = () => setState('idle');
  const preset = (a: number, b: number, c: number) => { setH(String(a)); setM(String(b)); setSec(String(c)); setState('idle'); };
  const idle = state === 'idle';

  return (
    <section className="tool-box" aria-label={s('aria.timer')}>
      {idle ? (
        <>
          <div className="controls">
            <label className="field"><span>{s('hours')}</span><input type="number" min={0} max={99} value={h} onChange={(e) => setH(e.target.value)} /></label>
            <label className="field"><span>{s('minutes')}</span><input type="number" min={0} value={m} onChange={(e) => setM(e.target.value)} /></label>
            <label className="field"><span>{s('seconds')}</span><input type="number" min={0} value={sec} onChange={(e) => setSec(e.target.value)} /></label>
          </div>
          <div className="actions" role="group" aria-label={s('aria.quickTimes')}>
            {PRESETS.map(([label, a, b, c]) => <button key={label} type="button" className="btn" onClick={() => preset(a, b, c)}>{s(label)}</button>)}
          </div>
          {!total && <p className="error" role="status">{s('error.empty')}</p>}
        </>
      ) : (
        <p className="big-result" data-testid="timer-display" role="timer" aria-live="off">{state === 'done' ? '00:00' : formatCountdown(left)}</p>
      )}
      {state === 'done' && <p role="alert" data-testid="timer-done"><strong>{s('done')}</strong></p>}
      <div className="actions">
        {idle && <button type="button" className="btn btn-primary" onClick={start} disabled={!total}>{s('start')}</button>}
        {state === 'running' && <button type="button" className="btn btn-primary" onClick={pause}>{s('pause')}</button>}
        {state === 'paused' && <button type="button" className="btn btn-primary" onClick={resume}>{s('resume')}</button>}
        {!idle && <button type="button" className="btn" onClick={reset}>{state === 'done' ? s('setNew') : s('common.reset')}</button>}
      </div>
      <p className="muted"><small>{s('note')}</small></p>
    </section>
  );
}

export function Stopwatch() {
  const { s } = useScreen();
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [splits, setSplits] = useState<number[]>([]);
  const baseRef = useRef({ start: 0, before: 0 });

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setElapsed(baseRef.current.before + performance.now() - baseRef.current.start), 33);
    return () => clearInterval(id);
  }, [running]);

  const start = () => { baseRef.current = { start: performance.now(), before: elapsed }; setRunning(true); };
  const stop = () => { setElapsed(baseRef.current.before + performance.now() - baseRef.current.start); setRunning(false); };
  const reset = () => { setRunning(false); setElapsed(0); setSplits([]); };
  const lap = () => setSplits((x) => [...x, baseRef.current.before + performance.now() - baseRef.current.start]);
  const laps = lapTimes(splits);
  const best = laps.length > 1 ? Math.min(...laps) : -1, worst = laps.length > 1 ? Math.max(...laps) : -1;

  return (
    <section className="tool-box" aria-label={s('label')}>
      <p className="big-result" data-testid="sw-display" role="timer" aria-live="off">{formatStopwatch(elapsed)}</p>
      <div className="actions">
        {running ? <button type="button" className="btn btn-primary" onClick={stop}>{s('stop')}</button> : <button type="button" className="btn btn-primary" onClick={start}>{elapsed ? s('resume') : s('start')}</button>}
        <button type="button" className="btn" onClick={lap} disabled={!running}>{s('lap')}</button>
        <button type="button" className="btn" onClick={reset} disabled={!elapsed && !running}>{s('common.reset')}</button>
      </div>
      {laps.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead><tr><th>{s('lap')}</th><th>{s('lapTime')}</th><th>{s('total')}</th></tr></thead>
            <tbody data-testid="sw-laps">
              {laps.map((t, i) => ({ t, i })).reverse().map(({ t, i }) => (
                <tr key={i}><td>{i + 1}</td><td>{formatStopwatch(t)}{t === best && ` ${s('fastest')}`}{t === worst && ` ${s('slowest')}`}</td><td>{formatStopwatch(splits[i])}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
