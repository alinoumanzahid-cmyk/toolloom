import { round2 } from './money';

export type CompoundResult = { final: number; contributed: number; interest: number; yearly: number[] };

/**
 * Balance after `years` with interest added `perYear` times a year (1, 2, 4 or 12) and a deposit at the end of
 * every month. At each compounding date interest is added first, then that month's deposit.
 * `yearly` holds the balance at the end of each year, plus the final balance if the term ends part way through a year.
 */
export function compound(principal: number, ratePercent: number, years: number, perYear: number, monthly: number): CompoundResult {
  const months = Math.round(years * 12);
  const step = 12 / perYear;
  const rp = ratePercent / 100 / perYear;
  let bal = principal;
  let contributed = principal;
  const yearly: number[] = [];
  for (let m = 1; m <= months; m++) {
    if (m % step === 0) bal += bal * rp;
    bal += monthly;
    contributed += monthly;
    if (m % 12 === 0) yearly.push(round2(bal));
  }
  if (months % 12 !== 0) yearly.push(round2(bal));
  return { final: round2(bal), contributed: round2(contributed), interest: round2(bal - contributed), yearly };
}
