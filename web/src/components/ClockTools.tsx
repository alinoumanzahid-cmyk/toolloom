'use client';

import { useEffect, useRef, useState } from 'react';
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

const PRESETS: [string, number, number, number][] = [['1 min', 0, 1, 0], ['5 min', 0, 5, 0], ['10 min', 0, 10, 0], ['25 min', 0, 25, 0], ['1 hour', 1, 0, 0]];

export function OnlineTimer() {
  const [h, setH] = useState('0');
  const [m, setM] = useState('5');
  const [s, setS] = useState('0');
  const [state, setState] = useState<'idle' | 'running' | 'paused' | 'done'>('idle');
  const [left, setLeft] = useState(0);
  const endRef = useRef(0);
  const total = durationMs(Number(h), Number(m), Number(s));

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
  const preset = (a: number, b: number, c: number) => { setH(String(a)); setM(String(b)); setS(String(c)); setState('idle'); };
  const idle = state === 'idle';

  return (
    <section className="tool-box" aria-label="Online timer">
      {idle ? (
        <>
          <div className="controls">
            <label className="field"><span>Hours</span><input type="number" min={0} max={99} value={h} onChange={(e) => setH(e.target.value)} /></label>
            <label className="field"><span>Minutes</span><input type="number" min={0} value={m} onChange={(e) => setM(e.target.value)} /></label>
            <label className="field"><span>Seconds</span><input type="number" min={0} value={s} onChange={(e) => setS(e.target.value)} /></label>
          </div>
          <div className="actions" role="group" aria-label="Quick times">
            {PRESETS.map(([label, a, b, c]) => <button key={label} type="button" className="btn" onClick={() => preset(a, b, c)}>{label}</button>)}
          </div>
          {!total && <p className="error" role="status">Enter a time greater than zero, up to 99 hours.</p>}
        </>
      ) : (
        <p className="big-result" data-testid="timer-display" role="timer" aria-live="off">{state === 'done' ? '00:00' : formatCountdown(left)}</p>
      )}
      {state === 'done' && <p role="alert" data-testid="timer-done"><strong>Time is up!</strong></p>}
      <div className="actions">
        {idle && <button type="button" className="btn btn-primary" onClick={start} disabled={!total}>Start</button>}
        {state === 'running' && <button type="button" className="btn btn-primary" onClick={pause}>Pause</button>}
        {state === 'paused' && <button type="button" className="btn btn-primary" onClick={resume}>Resume</button>}
        {!idle && <button type="button" className="btn" onClick={reset}>{state === 'done' ? 'Set a new time' : 'Reset'}</button>}
      </div>
      <p className="muted"><small>Keep this tab open. It plays a short beep when the time is up, so turn your sound on. Browsers can slow a tab in the background, but the timer still finishes on time.</small></p>
    </section>
  );
}

export function Stopwatch() {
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
    <section className="tool-box" aria-label="Stopwatch">
      <p className="big-result" data-testid="sw-display" role="timer" aria-live="off">{formatStopwatch(elapsed)}</p>
      <div className="actions">
        {running ? <button type="button" className="btn btn-primary" onClick={stop}>Stop</button> : <button type="button" className="btn btn-primary" onClick={start}>{elapsed ? 'Resume' : 'Start'}</button>}
        <button type="button" className="btn" onClick={lap} disabled={!running}>Lap</button>
        <button type="button" className="btn" onClick={reset} disabled={!elapsed && !running}>Reset</button>
      </div>
      {laps.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Lap</th><th>Lap time</th><th>Total</th></tr></thead>
            <tbody data-testid="sw-laps">
              {laps.map((t, i) => ({ t, i })).reverse().map(({ t, i }) => (
                <tr key={i}><td>{i + 1}</td><td>{formatStopwatch(t)}{t === best && ' (fastest)'}{t === worst && ' (slowest)'}</td><td>{formatStopwatch(splits[i])}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
