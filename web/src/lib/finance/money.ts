/** Rounds money to 2 decimals the same way on every platform (halves round up). */
export const round2 = (n: number): number => Math.floor(n * 100 + 0.5) / 100;

export function formatMoney(n: number): string {
  return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
