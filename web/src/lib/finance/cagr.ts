export function checkCagr(start: number, end: number, years: number): string {
  if (!(start > 0)) return 'The starting value must be more than 0.';
  if (!(end >= 0) || !Number.isFinite(end)) return 'The ending value cannot be negative.';
  if (!(years > 0) || !Number.isFinite(years)) return 'The number of years must be more than 0.';
  return '';
}

/** Compound annual growth rate as a percent, and the plain total growth. */
export function cagr(start: number, end: number, years: number) {
  return { rate: (Math.pow(end / start, 1 / years) - 1) * 100, totalGrowth: (end / start - 1) * 100, gain: end - start };
}

/** What the start value becomes after growing at `ratePercent` a year. */
export const futureValue = (start: number, ratePercent: number, years: number): number => start * Math.pow(1 + ratePercent / 100, years);
