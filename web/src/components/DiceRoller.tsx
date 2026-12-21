'use client';

import { useState } from 'react';
import { MAX_DICE, describeDice, flipCoins, parseDice, roll, type Roll } from '@/lib/gen/dice';

const QUICK = ['d4', 'd6', 'd8', 'd10', 'd12', 'd20', 'd100', '2d6'];

export function DiceRoller() {
  const [notation, setNotation] = useState('2d6');
  const [result, setResult] = useState<Roll | null>(null);
  const [coins, setCoins] = useState<('Heads' | 'Tails')[] | null>(null);
  const [coinCount, setCoinCount] = useState('1');
  const [history, setHistory] = useState<string[]>([]);
  const p = parseDice(notation);

  const rollIt = (n = notation) => {
    const q = parseDice(n);
    if (!q.ok) return;
    const r = roll(q.spec);
    setResult(r);
    setHistory((h) => [`${describeDice(r.spec)}: ${r.rolls.join(' + ')}${r.spec.modifier ? ` ${r.spec.modifier > 0 ? '+' : '-'} ${Math.abs(r.spec.modifier)}` : ''} = ${r.total}`, ...h].slice(0, 10));
  };
  const flip = () => {
    const n = Math.min(100, Math.max(1, Math.floor(Number(coinCount)) || 1));
    const c = flipCoins(n);
    setCoins(c);
    setHistory((h) => [`${n} ${n === 1 ? 'coin' : 'coins'}: ${c.join(', ')}`, ...h].slice(0, 10));
  };
  const heads = coins?.filter((c) => c === 'Heads').length ?? 0;

  return (
    <section className="tool-box" aria-label="Dice roller and coin flip">
      <h2>Roll dice</h2>
      <div className="controls">
        <label className="field"><span>Dice (for example d20, 2d6 or 3d8+2)</span>
          <input type="text" value={notation} onChange={(e) => setNotation(e.target.value)} data-testid="dice-input" spellCheck={false} />
        </label>
      </div>
      <div className="actions" role="group" aria-label="Quick dice">
        {QUICK.map((q) => <button key={q} type="button" className="btn" onClick={() => { setNotation(q); rollIt(q); }}>{q}</button>)}
      </div>
      {!p.ok && <p className="error" role="status">{p.error}</p>}
      <div className="actions"><button type="button" className="btn btn-primary" onClick={() => rollIt()} disabled={!p.ok}>Roll</button></div>
      {result && (
        <div role="status" aria-live="polite">
          <p className="big-result" data-testid="dice-total">{result.total}</p>
          <p data-testid="dice-rolls">{describeDice(result.spec)}: {result.rolls.join(' + ')}{result.spec.modifier ? ` ${result.spec.modifier > 0 ? '+' : '-'} ${Math.abs(result.spec.modifier)}` : ''}</p>
        </div>
      )}
      <h2>Flip coins</h2>
      <div className="controls">
        <label className="field"><span>How many coins (1 to {MAX_DICE})</span>
          <input type="number" min={1} max={MAX_DICE} value={coinCount} onChange={(e) => setCoinCount(e.target.value)} data-testid="coin-count" />
        </label>
      </div>
      <div className="actions"><button type="button" className="btn btn-primary" onClick={flip}>Flip</button></div>
      {coins && (
        <div role="status" aria-live="polite">
          <p className="big-result" data-testid="coin-result">{coins.length === 1 ? coins[0] : `${heads} heads, ${coins.length - heads} tails`}</p>
          {coins.length > 1 && <p className="muted" data-testid="coin-list">{coins.join(', ')}</p>}
        </div>
      )}
      {history.length > 0 && (<><h2>Recent rolls</h2><ol data-testid="dice-history">{history.map((h, i) => <li key={`${i}-${h}`}>{h}</li>)}</ol></>)}
      <p className="muted"><small>Every roll uses your browser&apos;s secure random numbers, so each side is equally likely.</small></p>
    </section>
  );
}
