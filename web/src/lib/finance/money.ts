/** Rounds money to 2 decimals the same way on every platform (halves round away from zero, so -0.125 becomes -0.13). */
export const round2 = (n: number): number => {
  const r = Math.floor(Math.abs(n) * 100 + 0.5) / 100;
  return n < 0 && r !== 0 ? -r : r;
};

export function formatMoney(n: number): string {
  return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
