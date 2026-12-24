import { round2 } from '../finance/money';

export type TipResult = { tip: number; total: number; perPerson: number; tipPerPerson: number };

/** Tip on a bill, split between people. With roundUp the total per person is rounded up to a whole amount. */
export function tipSplit(bill: number, tipPercent: number, people: number, roundUp = false, exclude = 0): TipResult {
  const p = Math.max(1, Math.floor(people));
  const baseTip = round2((Math.max(0,bill-exclude) * tipPercent) / 100);
  let total = round2(bill + baseTip);
  let perPerson = round2(total / p);
  if (roundUp) {
    perPerson = Math.ceil(total / p - 1e-9);
    total = round2(perPerson * p);
  }
  const tip = round2(total - bill);
  return { tip, total, perPerson, tipPerPerson: round2(tip / p) };
}
