'use client';

import { useEffect, useRef, useState } from 'react';
import { useScreen } from '@/i18n/Screen';
import { MAX_ENTRIES, parseEntries, randomIndex, sliceAt, spinTarget } from '@/lib/gen/picker';

const COLORS = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#a855f7', '#14b8a6', '#ec4899', '#84cc16'];
const SIZE = 320, R = 150, C = SIZE / 2;

function slicePath(i: number, n: number): string {
  if (n === 1) return `M ${C} ${C - R} A ${R} ${R} 0 1 1 ${C - 0.01} ${C - R} Z`;
  const a0 = ((i * 360) / n - 90) * (Math.PI / 180), a1 = (((i + 1) * 360) / n - 90) * (Math.PI / 180);
  const x0 = C + R * Math.cos(a0), y0 = C + R * Math.sin(a0), x1 = C + R * Math.cos(a1), y1 = C + R * Math.sin(a1);
  return `M ${C} ${C} L ${x0.toFixed(2)} ${y0.toFixed(2)} A ${R} ${R} 0 ${n === 2 ? 0 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)} Z`;
}

export function PickerWheel() {
  const { s } = useScreen();
  const [text, setText] = useState('Alex\nBlake\nCasey\nDrew\nEmerson\nFinley');
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const entries = parseEntries(text);
  const n = entries.length;
  const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const spin = () => {
    if (n < 2 || spinning) return;
    const w = randomIndex(n);
    const target = spinTarget(rotation, n, w, 5 + randomIndex(3));
    setWinner(null);
    setSpinning(true);
    setRotation(target);
    timer.current = setTimeout(() => { setSpinning(false); setWinner(entries[sliceAt(target, n)]); }, reduced ? 50 : 4200);
  };
  const removeWinner = () => {
    if (winner === null) return;
    const i = entries.indexOf(winner);
    setText(entries.filter((_, k) => k !== i).join('\n'));
    setWinner(null);
  };

  return (
    <section className="tool-box picker" aria-label={s('aria.section')}>
      <div className="picker-grid">
        <div className="picker-wheel">
          <div className="picker-pointer" aria-hidden="true">▼</div>
          {n >= 2 ? (
            <svg viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={s('aria.wheel', { n })} style={{ transform: `rotate(${rotation}deg)`, transition: spinning && !reduced ? 'transform 4s cubic-bezier(0.12, 0.7, 0.1, 1)' : 'none' }}>
              {entries.map((e, i) => {
                const mid = ((i + 0.5) * 360) / n - 90;
                const label = e.length > 16 ? `${e.slice(0, 15)}…` : e;
                return (
                  <g key={`${e}-${i}`}>
                    <path d={slicePath(i, n)} fill={COLORS[i % COLORS.length]} stroke="#0b0f14" strokeWidth="1" />
                    {n <= 40 && <text x={C + R * 0.62} y={C} fill="#fff" fontSize={n > 24 ? 9 : n > 12 ? 12 : 15} fontWeight="600" textAnchor="middle" dominantBaseline="middle" transform={`rotate(${mid} ${C} ${C})`}>{label}</text>}
                  </g>
                );
              })}
              <circle cx={C} cy={C} r="14" fill="#0b0f14" />
            </svg>
          ) : (
            <p className="muted picker-empty">{s('empty')}</p>
          )}
        </div>
        <div>
          <label className="field"><span>{s('entries.label')} <small className="muted">{s('entries.hint', { max: MAX_ENTRIES })}</small></span>
            <textarea className="wc-text" rows={10} value={text} onChange={(e) => { setText(e.target.value); setWinner(null); }} spellCheck={false} disabled={spinning} />
          </label>
          <div className="actions">
            <button type="button" className="btn btn-primary" onClick={spin} disabled={n < 2 || spinning}>{spinning ? s('spinning') : s('spin')}</button>
            <button type="button" className="btn" onClick={() => setText('')} disabled={spinning}>{s('common.clear')}</button>
          </div>
          <div role="status" aria-live="polite" data-testid="picker-result">
            {winner !== null && (
              <p className="calc-result">{s('winner')} <strong data-testid="picker-winner">{winner}</strong>{' '}
                <button type="button" className="btn btn-quiet" onClick={removeWinner}>{s('removeFromList')}</button></p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
