import { round2 } from './money';

export type ProfitResult = { profit: number; margin: number | null; markup: number | null };

export function profit(cost: number, price: number): ProfitResult {
  return {
    profit: round2(price - cost),
    margin: price === 0 ? null : round2(((price - cost) / price) * 100),
    markup: cost === 0 ? null : round2(((price - cost) / cost) * 100),
  };
}

/** Margin must be below 100. */
export function priceFromMargin(cost: number, margin: number): { price: number; profit: number } {
  const price = round2(cost / (1 - margin / 100));
  return { price, profit: round2(price - cost) };
}

export function priceFromMarkup(cost: number, markup: number): { price: number; profit: number } {
  const price = round2(cost * (1 + markup / 100));
  return { price, profit: round2(price - cost) };
}
