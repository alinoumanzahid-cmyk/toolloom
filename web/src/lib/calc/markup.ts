export type Pricing = { cost: number; price: number; profit: number; markup: number; margin: number };

/** From cost and the price you charge. Markup is profit over cost, margin is profit over price. */
export function fromPrice(cost: number, price: number): Pricing {
  const profit = price - cost;
  return { cost, price, profit, markup: cost === 0 ? NaN : (profit / cost) * 100, margin: price === 0 ? NaN : (profit / price) * 100 };
}
export const fromMarkup = (cost: number, markupPercent: number): Pricing => fromPrice(cost, cost * (1 + markupPercent / 100));
/** From the price and the margin you want, work back to the most the product can cost. */
export const fromMargin = (price: number, marginPercent: number): Pricing => fromPrice(price * (1 - marginPercent / 100), price);

export function checkMarkup(mode: 'markup' | 'price' | 'margin', a: number, b: number): string {
  if (!(a >= 0) || !Number.isFinite(a)) return mode === 'margin' ? 'Enter the selling price.' : 'Enter the cost.';
  if (!Number.isFinite(b)) return mode === 'markup' ? 'Enter the markup percent.' : mode === 'price' ? 'Enter the selling price.' : 'Enter the margin percent.';
  if (mode === 'margin' && b >= 100) return 'The margin must be under 100%.';
  if (mode === 'markup' && b <= -100) return 'The markup must be above -100%.';
  if (mode === 'margin' && a === 0) return 'The selling price must be more than 0.';
  if (mode === 'price' && a === 0) return 'The cost must be more than 0.';
  return '';
}
