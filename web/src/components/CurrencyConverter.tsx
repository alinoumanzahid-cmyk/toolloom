'use client';

import { useEffect, useMemo, useState } from 'react';
import { POPULAR, convertCurrency, loadRates, type RateTable } from '@/lib/currency/rates';
import { Card, num } from './CalcParts';

const names = typeof Intl !== 'undefined' && 'DisplayNames' in Intl ? new Intl.DisplayNames(['en'], { type: 'currency' }) : null;
const label = (code: string) => `${code} - ${names?.of(code) ?? code}`;
const fmt = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: Math.abs(n) >= 1 ? 2 : 6 });

export function CurrencyConverter() {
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
    <Card title="Convert currency">
      {error && <p className="error" role="alert">{error}</p>}
      {!table && !error && <p className="muted" role="status">Loading the latest exchange rates…</p>}
      {table && (
        <>
          <div className="controls">
            <label className="field"><span>Amount</span><input type="number" step="any" min={0} inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} /></label>
            <label className="field"><span>From</span><select value={from} onChange={(e) => setFrom(e.target.value)}>{options}</select></label>
            <label className="field"><span>To</span><select value={to} onChange={(e) => setTo(e.target.value)}>{options}</select></label>
          </div>
          <div className="actions"><button type="button" className="btn" onClick={() => { setFrom(to); setTo(from); }}>Swap currencies</button></div>
          <p className="calc-result" role="status" aria-live="polite" data-testid="fx-result">
            {result === null ? <span className="muted">Enter an amount of zero or more.</span> : <><strong>{fmt(a!)}</strong> {from} = <strong>{fmt(result)}</strong> {to}</>}
          </p>
          {rate !== null && <p className="muted" data-testid="fx-rate">1 {from} = {fmt(rate)} {to}</p>}
          <p className="muted note" data-testid="fx-updated">
            {stale && <strong>Saved rates from your last visit are being used because the latest could not be loaded. </strong>}
            Rates last updated: {table.updated || 'unknown'}. For information only, not for real transactions.
          </p>
        </>
      )}
      <p className="muted note"><a href="https://www.exchangerate-api.com" rel="noopener noreferrer">Rates By Exchange Rate API</a></p>
    </Card>
  );
}
