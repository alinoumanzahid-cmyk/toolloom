import { round2 } from './money';

export type DiscountResult = {
  afterDiscount: number;
  saved: number;
  tax: number;
  total: number;
  effectivePercent: number;
};

/** Price after one or two stacked discounts, then tax on the discounted price. */
export function discount(price: number, percent: number, extraPercent: number, taxPercent: number): DiscountResult {
  const afterDiscount = round2(price * (1 - percent / 100) * (1 - extraPercent / 100));
  const saved = round2(price - afterDiscount);
  const tax = round2((afterDiscount * taxPercent) / 100);
  return {
    afterDiscount,
    saved,
    tax,
    total: round2(afterDiscount + tax),
    effectivePercent: price > 0 ? round2((saved / price) * 100) : 0,
  };
}

/** Discount percent between two prices. Negative means the price went up. Null if the original is not above zero. */
export const findDiscountPercent = (original: number, sale: number): number | null =>
  original <= 0 ? null : round2(((original - sale) / original) * 100);
