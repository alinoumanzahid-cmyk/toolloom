/** Rounds money to 2 decimals the same way on every platform (halves round away from zero, so -0.125 becomes -0.13). */
export const round2 = (n: number): number => {
  const r = Math.floor(Math.abs(n) * 100 + 0.5) / 100;
  return n < 0 && r !== 0 ? -r : r;
};

export function formatMoney(n: number): string {
  return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export const ACCOUNT_CURRENCIES = ['USD', 'EUR', 'GBP', 'PKR', 'INR', 'JPY', 'CAD', 'AUD', 'AED', 'SAR'] as const;

export function formatAccountMoney(value: number, locale: string, currency: string): string {
  const digits = currency === 'JPY' ? 0 : 2; // yen has no smaller unit
  return value.toLocaleString(locale, { style: 'currency', currency, minimumFractionDigits: digits, maximumFractionDigits: digits });
}
