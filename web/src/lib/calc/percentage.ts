/** Rounds to at most 4 decimal places, the same way on every platform. */
export const round4 = (n: number): number => Math.round(n * 1e4) / 1e4 + 0; // + 0 turns -0 into 0

export const percentOf = (percent: number, value: number): number => round4((percent * value) / 100);

/** What percent is `part` of `whole`? Null when the whole is zero. */
export const whatPercent = (part: number, whole: number): number | null =>
  whole === 0 ? null : round4((part / whole) * 100);

/** Percent change from `from` to `to`. Null when starting from zero. */
export const percentChange = (from: number, to: number): number | null =>
  from === 0 ? null : round4(((to - from) / Math.abs(from)) * 100);

export const applyPercent = (value: number, percent: number, direction: 'increase' | 'decrease'): number =>
  round4(direction === 'increase' ? value * (1 + percent / 100) : value * (1 - percent / 100));

export function formatResult(n: number | null): string {
  if (n === null || !Number.isFinite(n)) return '';
  return n.toLocaleString('en-US', { maximumFractionDigits: 4 });
}

/** Recover the starting value after a percentage increase or decrease. */
export function reversePercent(value: number, percent: number, direction: 'increase' | 'decrease'): number | null {
  const factor = 1 + (direction === 'increase' ? percent : -percent) / 100;
  return factor === 0 ? null : round4(value / factor);
}
