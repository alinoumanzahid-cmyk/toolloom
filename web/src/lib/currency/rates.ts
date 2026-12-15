export type RateTable = {
  base: string;
  rates: Record<string, number>;
  /** When the provider last updated the rates, as the provider reports it. */
  updated: string;
  /** When this device downloaded them (epoch ms). */
  fetchedAt: number;
};

export const RATES_URL = 'https://open.er-api.com/v6/latest/USD';
export const CACHE_KEY = 'toolloom-rates-v1';
export const CACHE_MS = 6 * 60 * 60 * 1000;
export const POPULAR = ['USD', 'EUR', 'GBP', 'PKR', 'INR', 'AED', 'SAR', 'CAD', 'AUD', 'JPY', 'CNY', 'CHF', 'TRY', 'BDT'];

/** Amount converted through the base currency, rounded to 6 significant digits. */
export function convertCurrency(amount: number, from: string, to: string, rates: Record<string, number>): number {
  return Number(((amount / rates[from]) * rates[to]).toPrecision(6));
}

/** Validates the provider's response. Returns null for anything unexpected. */
export function parseRates(json: unknown, now: number): RateTable | null {
  if (typeof json !== 'object' || json === null) return null;
  const j = json as Record<string, unknown>;
  if (j.result !== 'success' || typeof j.base_code !== 'string' || typeof j.rates !== 'object' || j.rates === null) return null;
  const rates: Record<string, number> = {};
  for (const [k, v] of Object.entries(j.rates as Record<string, unknown>)) {
    if (/^[A-Z]{3}$/.test(k) && typeof v === 'number' && Number.isFinite(v) && v > 0) rates[k] = v;
  }
  if (Object.keys(rates).length < 20 || !rates[j.base_code]) return null;
  return { base: j.base_code, rates, updated: typeof j.time_last_update_utc === 'string' ? j.time_last_update_utc : '', fetchedAt: now };
}

type Store = Pick<Storage, 'getItem' | 'setItem'>;

function readCache(store: Store | null): RateTable | null {
  try {
    const raw = store?.getItem(CACHE_KEY);
    if (!raw) return null;
    const t = JSON.parse(raw) as RateTable;
    return parseRates({ result: 'success', base_code: t.base, rates: t.rates, time_last_update_utc: t.updated }, t.fetchedAt);
  } catch {
    return null;
  }
}

/**
 * Rates from this device's saved copy if it is under six hours old, otherwise freshly downloaded.
 * If the download fails but an older saved copy exists, that is returned with `stale: true`.
 */
export async function loadRates(fetchFn: typeof fetch, store: Store | null, now: number): Promise<{ table: RateTable; stale: boolean }> {
  const cached = readCache(store);
  if (cached && now - cached.fetchedAt < CACHE_MS) return { table: cached, stale: false };
  try {
    const res = await fetchFn(RATES_URL, { cache: 'no-store' });
    if (!res.ok) throw new Error(`status ${res.status}`);
    const table = parseRates(await res.json(), now);
    if (!table) throw new Error('unexpected response');
    try { store?.setItem(CACHE_KEY, JSON.stringify(table)); } catch { /* storage full or blocked */ }
    return { table, stale: false };
  } catch {
    if (cached) return { table: cached, stale: true };
    throw new Error('The exchange rates could not be loaded. Check your connection and try again.');
  }
}
