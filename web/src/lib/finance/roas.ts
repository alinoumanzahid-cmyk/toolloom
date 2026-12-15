import { round2 } from './money';

export type RoasResult = { roas: number; returnPercent: number; acos: number | null; breakEven: number | null; profit: number | null };

/** `spend` must be above zero. `margin` (percent, above zero) is optional. */
export function roas(spend: number, revenue: number, margin: number | null): RoasResult {
  return {
    roas: round2(revenue / spend),
    returnPercent: round2((revenue / spend) * 100),
    acos: revenue > 0 ? round2((spend / revenue) * 100) : null,
    breakEven: margin ? round2(100 / margin) : null,
    profit: margin ? round2((revenue * margin) / 100 - spend) : null,
  };
}
