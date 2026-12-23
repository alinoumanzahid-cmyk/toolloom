/** Regions for the tools whose numbers depend on where the visitor is. */
export const REGIONS = ['us', 'ca', 'gb', 'de', 'fr', 'es', 'it', 'nl', 'ie', 'eu', 'other'] as const;
export type Region = (typeof REGIONS)[number];

/** Cookie holding the country the request came from (set by the proxy) and the visitor's own choice. */
export const GEO_COOKIE = 'geo';
export const REGION_COOKIE = 'region';

// Other countries that use the euro.
const EURO = ['AT', 'BE', 'BG', 'HR', 'CY', 'EE', 'FI', 'GR', 'LV', 'LT', 'LU', 'MT', 'PT', 'SK', 'SI'];
const OWN: Record<string, Region> = { US: 'us', CA: 'ca', GB: 'gb', DE: 'de', FR: 'fr', ES: 'es', IT: 'it', NL: 'nl', IE: 'ie' };

export const isRegion = (x: unknown): x is Region => (REGIONS as readonly unknown[]).includes(x);
export const regionFromCountry = (code: string | null | undefined): Region => (code ? OWN[code] ?? (EURO.includes(code) ? 'eu' : 'other') : 'other');

export type Area = 'us' | 'ca' | 'gb' | 'eu' | 'other';
/** Groups the euro countries, for tools where they all behave the same. */
export const areaOf = (r: Region): Area => (r === 'us' || r === 'ca' || r === 'gb' || r === 'other' ? r : 'eu');

const CURRENCY: Record<Area, string | null> = { us: 'USD', ca: 'CAD', gb: 'GBP', eu: 'EUR', other: null };
export const currencyOf = (r: Region): string | null => CURRENCY[areaOf(r)];

/** Pages with a region menu. */
export const REGION_PATHS = ['/vat-calculator', '/gst-calculator', '/sales-tax-calculator', '/salary-calculator', '/mortgage-calculator', '/house-affordability-calculator', '/rent-calculator', '/auto-loan-calculator', '/fuel-cost-calculator', '/bmi-calculator'];
