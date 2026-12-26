'use client';

import { useState } from 'react';
import { useScreen } from '@/i18n/Screen';
import { downloadCsv } from '@/lib/csv';
import { COUNTRIES, MAX_ADDRESSES, PLACES, addressLines, makeAddresses, placeLabel, type Address, type Country } from '@/lib/gen/address';

export function AddressGenerator() {
  const { s, locale } = useScreen();
  const [country, setCountry] = useState<Country>('US');
  const [place, setPlace] = useState('');
  const [count, setCount] = useState('5');
  const [name, setName] = useState(true);
  const [phone, setPhone] = useState(true);
  const [email, setEmail] = useState(false);
  const [result, setResult] = useState<Address[]>([]);
  const [copied, setCopied] = useState(-2);
  const names = new Intl.DisplayNames([locale], { type: 'region' });
  const countryName = (c: Country) => names.of(c) ?? c;
  const block = (a: Address) => [name && a.name, ...addressLines(a), countryName(a.country), phone && a.phone, email && a.email].filter(Boolean).join('\n');
  const copy = async (text: string, id: number) => {
    try { await navigator.clipboard.writeText(text); setCopied(id); setTimeout(() => setCopied(-2), 1500); } catch { setCopied(-2); }
  };
  const columns = () => {
    const keys = [...(name ? ['name' as const] : []), 'street' as const, 'city' as const, 'region' as const, 'postcode' as const, 'country' as const, ...(phone ? ['phone' as const] : []), ...(email ? ['email' as const] : [])];
    return { keys, rows: result.map((a) => keys.map((k) => a[k])) };
  };
  const json = () => {
    const { keys, rows } = columns();
    const url = URL.createObjectURL(new Blob([JSON.stringify(rows.map((r) => Object.fromEntries(keys.map((k, i) => [k, r[i]]))), null, 2)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'test-addresses.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const check = (label: string, checked: boolean, set: (v: boolean) => void) => <label className="check"><input type="checkbox" checked={checked} onChange={(e) => set(e.target.checked)} /> {label}</label>;
  return (
    <section className="tool-box" aria-label={s('address.label')}>
      <div className="controls">
        <label className="field"><span>{s('address.country')}</span>
          <select value={country} onChange={(e) => { setCountry(e.target.value as Country); setPlace(''); setResult([]); }}>
            {COUNTRIES.map((c) => <option key={c} value={c}>{countryName(c)}</option>)}
          </select>
        </label>
        <label className="field"><span>{s('address.city')}</span>
          <select value={place} onChange={(e) => setPlace(e.target.value)}>
            <option value="">{s('address.anyCity')}</option>
            {PLACES[country].map((p, i) => <option key={i} value={i}>{placeLabel(p, country)}</option>)}
          </select>
        </label>
        <label className="field"><span>{s('address.howMany', { max: MAX_ADDRESSES })}</span><input type="number" inputMode="numeric" min={1} max={MAX_ADDRESSES} value={count} onChange={(e) => setCount(e.target.value)} /></label>
      </div>
      <fieldset className="checks"><legend>{s('address.include')}</legend>
        {check(s('address.name'), name, setName)}
        {check(s('address.phone'), phone, setPhone)}
        {check(s('address.email'), email, setEmail)}
      </fieldset>
      <div className="actions"><button type="button" className="btn btn-primary" onClick={() => setResult(makeAddresses(country, place === '' ? null : Number(place), Number(count)))}>{s('address.generate')}</button></div>
      <p className="muted note">{s('address.note')}</p>
      <div aria-live="polite">
        {result.length === 0 ? <p className="muted">{s('address.empty')}</p> : (
          <>
            <div className="actions">
              <button type="button" className="btn" onClick={() => copy(result.map(block).join('\n\n'), -1)}>{copied === -1 ? s('common.copied') : s('address.copyAll')}</button>
              <button type="button" className="btn" onClick={() => { const c = columns(); downloadCsv('test-addresses.csv', [c.keys, ...c.rows]); }}>{s('common.download')} CSV</button>
              <button type="button" className="btn" onClick={json}>{s('common.download')} JSON</button>
            </div>
            <ul className="address-list">
              {result.map((a, i) => (
                <li key={i} className="calc-card">
                  <p className="pre-line" dir="ltr" data-testid="address">{block(a)}</p>
                  <button type="button" className="btn" onClick={() => copy(block(a), i)}>{copied === i ? s('common.copied') : s('common.copy')}</button>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  );
}
