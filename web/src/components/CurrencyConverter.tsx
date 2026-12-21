'use client';

import { useEffect, useMemo, useState } from 'react';
import { POPULAR, convertCurrency, loadRates, type RateTable } from '@/lib/currency/rates';
import { Card, num } from './CalcParts';
import { useScreen } from '@/i18n/Screen';

const names = typeof Intl !== 'undefined' && 'DisplayNames' in Intl ? new Intl.DisplayNames(['en'], { type: 'currency' }) : null;
const label = (code: string) => `${code} - ${names?.of(code) ?? code}`;
const fmt = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: Math.abs(n) >= 1 ? 2 : 6 });

export function CurrencyConverter() {
  const { s } = useScreen();
  const [table, setTable] = useState<RateTable | null>(null);
  const [stale, setStale] = useState(false);
  const [error, setError] = useState('');
  const [amount, setAmount] = useState('100');
  const [from, setFrom] = useState('USD');
  const [to, setTo] = useState('PKR');

  useEffect(() => {
    let live = true;
    loadRates(fetch, window.localStorage, Date.now()).then(
      (r) => { if (live) { setTable(r.table); setStale(r.stale); } },
      (e: Error) => { if (live) setError(e.message); },
    );
    return () => { live = false; };
  }, []);

  const codes = useMemo(() => {
    if (!table) return [];
    const all = Object.keys(table.rates).sort();
    const top = POPULAR.filter((c) => c in table.rates);
    return [...top, ...all.filter((c) => !top.includes(c))];
  }, [table]);

  const a = num(amount);
  const result = table && a !== null && a >= 0 ? convertCurrency(a, from, to, table.rates) : null;
  const rate = table ? convertCurrency(1, from, to, table.rates) : null;

  const options = codes.map((c) => <option key={c} value={c}>{label(c)}</option>);
  return (
    <Card title={s('title')}>
      {error && <p className="error" role="alert">{error}</p>}
      {!table && !error && <p className="muted" role="status">{s('loading')}</p>}
      {table && (
        <>
          <div className="controls">
            <label className="field"><span>{s('amount')}</span><input type="number" step="any" min={0} inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} /></label>
            <label className="field"><span>{s('from')}</span><select value={from} onChange={(e) => setFrom(e.target.value)}>{options}</select></label>
            <label className="field"><span>{s('to')}</span><select value={to} onChange={(e) => setTo(e.target.value)}>{options}</select></label>
          </div>
          <div className="actions"><button type="button" className="btn" onClick={() => { setFrom(to); setTo(from); }}>{s('swap')}</button></div>
          <p className="calc-result" role="status" aria-live="polite" data-testid="fx-result">
            {result === null ? <span className="muted">{s('enterAmount')}</span> : <><strong>{fmt(a!)}</strong> {from} = <strong>{fmt(result)}</strong> {to}</>}
          </p>
          {rate !== null && <p className="muted" data-testid="fx-rate">1 {from} = {fmt(rate)} {to}</p>}
          <p className="muted note" data-testid="fx-updated">
            {stale && <strong>{s('staleNote')}</strong>}
            {s('updated', { when: table.updated || s('unknown') })}
          </p>
        </>
      )}
      <p className="muted note"><a href="https://www.exchangerate-api.com" rel="noopener noreferrer">{s('credit')}</a></p>
    </Card>
  );
}
