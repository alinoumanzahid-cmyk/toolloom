import { round2 } from './money';

export type RoiResult = { profit: number; roi: number; annualized: number | null };

/** `invested` must be above zero. `years` is optional; without it annualized is null. */
export function roi(invested: number, finalValue: number, years: number | null): RoiResult {
  return {
    profit: round2(finalValue - invested),
    roi: round2(((finalValue - invested) / invested) * 100),
    annualized: !years ? null : round2((Math.pow(finalValue / invested, 1 / years) - 1) * 100),
  };
}
