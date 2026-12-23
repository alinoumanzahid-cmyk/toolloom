'use client';

import { createContext, useContext, useSyncExternalStore, type ReactNode } from 'react';
import { useScreen } from '@/i18n/Screen';
import { formatMoney } from '@/lib/finance/money';
import { GEO_COOKIE, REGION_COOKIE, REGIONS, currencyOf, isRegion, regionFromCountry, type Region } from '@/lib/region';

const RegionContext = createContext<Region>('other');
const CHANGED = 'regionchange';

const cookie = (name: string) => document.cookie.split('; ').find((c) => c.startsWith(`${name}=`))?.slice(name.length + 1);

/** The visitor's own choice wins over the region their request came from. */
function read(allowed: readonly Region[]): Region {
  const saved = cookie(REGION_COOKIE);
  const found = isRegion(saved) ? saved : regionFromCountry(cookie(GEO_COOKIE));
  return allowed.includes(found) ? found : 'other';
}

const subscribe = (cb: () => void) => {
  window.addEventListener(CHANGED, cb);
  return () => window.removeEventListener(CHANGED, cb);
};

/** Money in the chosen region's currency; a plain number outside a region tool or for "Other". */
export function useMoney() {
  const currency = currencyOf(useContext(RegionContext));
  return (n: number) => (currency ? n.toLocaleString('en-US', { style: 'currency', currency }) : formatMoney(n));
}

/** A region menu above a calculator. The calculator restarts with that region's starting values when it changes. */
export function Regional({ regions = REGIONS, note, children }: { regions?: readonly Region[]; note?: string; children: (region: Region) => ReactNode }) {
  const { s, locale } = useScreen();
  // The page is built once for everyone, so it starts as "other" and switches in the browser.
  const region = useSyncExternalStore(subscribe, () => read(regions), () => 'other' as const);
  const names = new Intl.DisplayNames([locale], { type: 'region' });
  const label = (r: Region) => (r === 'other' ? s('common.region.other') : r === 'eu' ? s('common.region.eu') : names.of(r.toUpperCase()));
  const choose = (r: string) => {
    document.cookie = `${REGION_COOKIE}=${r}; path=/; max-age=31536000; samesite=lax`;
    window.dispatchEvent(new Event(CHANGED));
  };
  return (
    <RegionContext.Provider value={region}>
      <div className="region-bar">
        <label>
          <span className="region-title"><span aria-hidden="true">🌍</span> {s('common.region')}</span>
          <select value={region} onChange={(e) => choose(e.target.value)} data-testid="region">
            {regions.map((r) => <option key={r} value={r} suppressHydrationWarning>{label(r)}</option>)}
          </select>
        </label>
      </div>
      {note && region !== 'other' && <p className="muted note">{note}</p>}
      <div key={region}>{children(region)}</div>
    </RegionContext.Provider>
  );
}
