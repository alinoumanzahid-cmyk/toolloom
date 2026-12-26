'use client';

import { useEffect, useState } from 'react';
import { useScreen } from '@/i18n/Screen';
import { downloadCsv } from '@/lib/csv';
import { COUNTRIES, MAX_ADDRESSES, NO_SALES_TAX, addressLines, makeAddresses, placesFor, regionsOf, type Address, type Country } from '@/lib/gen/address';

function save(name: string, type: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function AddressGenerator() {
  const { s, locale } = useScreen();
  const [country, setCountry] = useState<Country>('US');
  const [region, setRegion] = useState('');
  const [city, setCity] = useState('');
  const [count, setCount] = useState('1');
  const [name, setName] = useState(true);
  const [phone, setPhone] = useState(true);
  const [email, setEmail] = useState(false);
  const [result, setResult] = useState<Address[]>([]);
  const [copied, setCopied] = useState('');

  // The first address is made after the page loads, so the server and the browser never disagree about it.
  useEffect(() => {
    const timer = setTimeout(() => setResult(makeAddresses('US', {}, 1)), 0);
    return () => clearTimeout(timer);
  }, []);

  /** Changing the place shows new addresses at once. */
  const choose = (nextCountry: Country, nextRegion: string, nextCity: string) => {
    setCountry(nextCountry); setRegion(nextRegion); setCity(nextCity);
    setResult(makeAddresses(nextCountry, { region: nextRegion, city: nextCity }, Number(count)));
  };
  const names = new Intl.DisplayNames([locale], { type: 'region' });
  const countryName = (c: Country) => names.of(c) ?? c;
  const cities = [...new Set(placesFor(country, { region }).map((p) => p.city))];
  const hasPhone = !!result[0]?.phone;
  const block = (a: Address) => [name && `${a.firstName} ${a.lastName}`, ...addressLines(a), countryName(a.country), phone && a.phone, email && a.email].filter(Boolean).join('\n');
  const copy = async (text: string, id: string) => {
    try { await navigator.clipboard.writeText(text); setCopied(id); setTimeout(() => setCopied(''), 1500); } catch { setCopied(''); }
  };
  const fields = (a: Address): [string, string, string][] => ([
    name && ['firstName', s('address.firstName'), a.firstName],
    name && ['lastName', s('address.lastName'), a.lastName],
    ['street', s('address.street'), a.street],
    ['city', s('address.city'), a.city],
    a.region && ['region', s('address.region'), a.region],
    ['postcode', s('address.postcode'), a.postcode],
    ['country', s('address.country'), countryName(a.country)],
    phone && a.phone && ['phone', s('address.phone'), a.phone],
    email && ['email', s('address.email'), a.email],
  ] as ([string, string, string] | false | '')[]).filter((f): f is [string, string, string] => !!f);
  const columns = () => {
    const keys: (keyof Address)[] = [...(name ? ['firstName', 'lastName'] as const : []), 'street', 'city', 'region', 'postcode', 'country', ...(phone ? ['phone'] as const : []), ...(email ? ['email'] as const : [])];
    return { keys, rows: result.map((a) => keys.map((k) => a[k])) };
  };
  const all = () => result.map(block).join('\n\n');
  const check = (label: string, checked: boolean, set: (v: boolean) => void) => <label className="check"><input type="checkbox" checked={checked} onChange={(e) => set(e.target.checked)} /> {label}</label>;
  return (
    <section className="tool-box" aria-label={s('address.label')}>
      <div className="controls">
        <label className="field"><span>{s('address.country')}</span>
          <select value={country} onChange={(e) => choose(e.target.value as Country, '', '')}>
            {COUNTRIES.map((c) => <option key={c} value={c}>{countryName(c)}</option>)}
          </select>
        </label>
        <label className="field"><span>{s('address.region')}</span>
          <select value={region} onChange={(e) => choose(country, e.target.value, '')}>
            <option value="">{s('address.anyRegion')}</option>
            {country === 'US' && <option value={NO_SALES_TAX}>{s('address.noSalesTax')}</option>}
            {regionsOf(country).map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </label>
        <label className="field"><span>{s('address.city')}</span>
          <select value={city} onChange={(e) => choose(country, region, e.target.value)}>
            <option value="">{s('address.anyCity')}</option>
            {cities.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
        <label className="field"><span>{s('address.howMany', { max: MAX_ADDRESSES })}</span><input type="number" inputMode="numeric" min={1} max={MAX_ADDRESSES} value={count} onChange={(e) => setCount(e.target.value)} /></label>
      </div>
      <fieldset className="checks address-checks"><legend>{s('address.include')}</legend>
        {check(s('address.name'), name, setName)}
        {check(s('address.phone'), phone, setPhone)}
        {check(s('address.email'), email, setEmail)}
      </fieldset>
      <div className="actions"><button type="button" className="btn btn-primary" onClick={() => setResult(makeAddresses(country, { region, city }, Number(count)))}>{s('address.generate')}</button></div>
      {result.length > 0 && (
        <>
          <p className="visually-hidden" role="status">{copied ? s('common.copied') : ''}</p>
          <ul className="address-list">
            {result.map((a, i) => (
              <li key={i} className="calc-card" data-testid="address">
                <div className="address-fields">
                  {fields(a).map(([id, label, value]) => (
                    <button key={id} type="button" className="address-field" aria-label={`${s('address.copyField', { field: label })}: ${value}`} onClick={() => copy(value, `${i}-${id}`)}>
                      <span className="muted">{copied === `${i}-${id}` ? s('common.copied') : label}</span>
                      <strong dir="auto">{value}</strong>
                      <span aria-hidden="true" className="muted">⧉</span>
                    </button>
                  ))}
                </div>
                <button type="button" className="btn" onClick={() => copy(block(a), String(i))}>{copied === String(i) ? s('common.copied') : s('address.copyAddress')}</button>
              </li>
            ))}
          </ul>
          <div className="actions">
            <button type="button" className="btn" onClick={() => copy(all(), 'all')}>{copied === 'all' ? s('common.copied') : s('address.copyAll')}</button>
            <button type="button" className="btn" onClick={() => { const c = columns(); downloadCsv('test-addresses.csv', [c.keys, ...c.rows]); }}>{s('common.download')} CSV</button>
            <button type="button" className="btn" onClick={() => { const c = columns(); save('test-addresses.json', 'application/json', JSON.stringify(c.rows.map((r) => Object.fromEntries(c.keys.map((k, i) => [k, r[i]]))), null, 2)); }}>{s('common.download')} JSON</button>
            <button type="button" className="btn" onClick={() => save('test-addresses.txt', 'text/plain;charset=utf-8', all())}>{s('common.download')} TXT</button>
          </div>
          {phone && !hasPhone && <p className="muted note">{s('address.noPhone')}</p>}
        </>
      )}
      <p className="muted note">{s('address.note')}</p>
    </section>
  );
}
