'use client';

import { useState } from 'react';
import { useScreen } from '@/i18n/Screen';
import { MAX_DICE, MAX_SIDES, describeDice, flipCoins, parseDice, roll, type Roll } from '@/lib/gen/dice';

const QUICK = ['d4', 'd6', 'd8', 'd10', 'd12', 'd20', 'd100', '2d6'];

export function DiceRoller() {
  const { s, p } = useScreen();
  const [notation, setNotation] = useState('2d6');
  const [result, setResult] = useState<Roll | null>(null);
  const [coins, setCoins] = useState<('Heads' | 'Tails')[] | null>(null);
  const [coinCount, setCoinCount] = useState('1');
  const [history, setHistory] = useState<string[]>([]);
  const parsed = parseDice(notation);
  const coinName = (c: 'Heads' | 'Tails') => (c === 'Heads' ? s('heads') : s('tails'));
  const errorText = (e: string) => {
    if (e === 'Write dice like d20, 2d6 or 3d8+2.') return s('error.notation');
    if (e === `Roll between 1 and ${MAX_DICE} dice at a time.`) return s('error.count', { max: MAX_DICE });
    if (e === `A die needs between 2 and ${MAX_SIDES} sides.`) return s('error.sides', { max: MAX_SIDES });
    return e;
  };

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
    setHistory((h) => [`${p('history.coins', n)}: ${c.map(coinName).join(', ')}`, ...h].slice(0, 10));
  };
  const heads = coins?.filter((c) => c === 'Heads').length ?? 0;

  return (
    <section className="tool-box" aria-label={s('ariaLabel')}>
      <h2>{s('rollTitle')}</h2>
      <div className="controls">
        <label className="field"><span>{s('diceLabel')}</span>
          <input type="text" value={notation} onChange={(e) => setNotation(e.target.value)} data-testid="dice-input" spellCheck={false} />
        </label>
      </div>
      <div className="actions" role="group" aria-label={s('quickAria')}>
        {QUICK.map((q) => <button key={q} type="button" className="btn" onClick={() => { setNotation(q); rollIt(q); }}>{q}</button>)}
      </div>
      {!parsed.ok && <p className="error" role="status">{errorText(parsed.error)}</p>}
      <div className="actions"><button type="button" className="btn btn-primary" onClick={() => rollIt()} disabled={!parsed.ok}>{s('roll')}</button></div>
      {result && (
        <div role="status" aria-live="polite">
          <p className="big-result" data-testid="dice-total">{result.total}</p>
          <p data-testid="dice-rolls">{describeDice(result.spec)}: {result.rolls.join(' + ')}{result.spec.modifier ? ` ${result.spec.modifier > 0 ? '+' : '-'} ${Math.abs(result.spec.modifier)}` : ''}</p>
        </div>
      )}
      <h2>{s('flipTitle')}</h2>
      <div className="controls">
        <label className="field"><span>{s('coinsLabel', { max: MAX_DICE })}</span>
          <input type="number" min={1} max={MAX_DICE} value={coinCount} onChange={(e) => setCoinCount(e.target.value)} data-testid="coin-count" />
        </label>
      </div>
      <div className="actions"><button type="button" className="btn btn-primary" onClick={flip}>{s('flip')}</button></div>
      {coins && (
        <div role="status" aria-live="polite">
          <p className="big-result" data-testid="coin-result">{coins.length === 1 ? coinName(coins[0]) : s('coinSummary', { heads, tails: coins.length - heads })}</p>
          {coins.length > 1 && <p className="muted" data-testid="coin-list">{coins.map(coinName).join(', ')}</p>}
        </div>
      )}
      {history.length > 0 && (<><h2>{s('recentTitle')}</h2><ol data-testid="dice-history">{history.map((h, i) => <li key={`${i}-${h}`}>{h}</li>)}</ol></>)}
      <p className="muted"><small>{s('footnote')}</small></p>
    </section>
  );
}
