import { round2 } from './money';

const r3 = (n: number) => Math.floor(n * 1000 + 0.5) / 1000;
const pct = (profit: number, revenue: number): number | null => (revenue > 0 ? round2((profit / revenue) * 100) : null);

// ---------- Etsy ----------
export type EtsyInput = { price: number; shipCharged: number; shipCost: number; itemCost: number; listingFee: number; txnPct: number; procPct: number; procFixed: number; offsitePct: number; offsiteCap: number };
export function etsyProfit(i: EtsyInput) {
  const revenue = round2(i.price + i.shipCharged);
  const transaction = round2((revenue * i.txnPct) / 100);
  const processing = round2((revenue * i.procPct) / 100 + i.procFixed);
  const offsite = round2(Math.min((revenue * i.offsitePct) / 100, i.offsiteCap));
  const totalFees = round2(i.listingFee + transaction + processing + offsite);
  const profit = round2(revenue - totalFees - i.itemCost - i.shipCost);
  return { revenue, listing: i.listingFee, transaction, processing, offsite, totalFees, profit, totalCost: round2(revenue-profit), margin: pct(profit, revenue) };
}

// ---------- eBay ----------
export type EbayInput = { price: number; shipCharged: number; taxPct: number; fvfPct: number; tierAbove: number; tierPct: number; perOrderLow: number; perOrderHigh: number; adPct: number; itemCost: number; shipCost: number };
export function ebayProfit(i: EbayInput) {
  const revenue = round2(i.price + i.shipCharged);
  const buyerTotal = round2(revenue * (1 + i.taxPct / 100)); // eBay charges its percentage on the buyer's total, tax included
  const finalValue = round2((Math.min(buyerTotal, i.tierAbove) * i.fvfPct) / 100 + (Math.max(0, buyerTotal - i.tierAbove) * i.tierPct) / 100);
  const perOrder = buyerTotal <= 10 ? i.perOrderLow : i.perOrderHigh;
  const ads = round2((buyerTotal * i.adPct) / 100) // eBay's ad fee covers the whole sale, shipping and tax included;
  const totalFees = round2(finalValue + perOrder + ads);
  const profit = round2(revenue - totalFees - i.itemCost - i.shipCost);
  return { revenue, buyerTotal, finalValue, perOrder, ads, totalFees, profit, totalCost: round2(revenue-profit), margin: pct(profit, revenue) };
}

// ---------- Amazon FBA ----------
export type AmazonInput = { price: number; itemCost: number; referralPct: number; fbaFee: number; inbound: number; storage: number; adCost: number; other: number };
export function amazonProfit(i: AmazonInput) {
  const referral = round2((i.price * i.referralPct) / 100);
  const totalFees = round2(referral + i.fbaFee);
  const otherCosts = i.itemCost + i.inbound + i.storage + i.adCost + i.other;
  const profit = round2(i.price - totalFees - otherCosts);
  const breakEvenPrice = i.referralPct < 100 ? round2((i.fbaFee + otherCosts) / (1 - i.referralPct / 100)) : null;
  return { referral, totalFees, profit, totalCost: round2(i.price-profit), margin: pct(profit, i.price), roi: i.itemCost > 0 ? round2((profit / i.itemCost) * 100) : null, breakEvenPrice };
}

// ---------- Shopify ----------
export type ShopifyInput = { price: number; discountPct: number; shipCharged: number; shipCost: number; itemCost: number; payPct: number; payFixed: number; thirdPartyPct: number; adCost: number; packaging: number; planMonthly: number; ordersPerMonth: number };
export function shopifyProfit(i: ShopifyInput) {
  const sale = round2(i.price * (1 - i.discountPct / 100));
  const revenue = round2(sale + i.shipCharged);
  const processing = round2((revenue * i.payPct) / 100 + i.payFixed);
  const thirdParty = round2((revenue * i.thirdPartyPct) / 100);
  const planShare = i.ordersPerMonth > 0 ? round2(i.planMonthly / i.ordersPerMonth) : 0;
  const beforePlan = revenue - processing - thirdParty - i.itemCost - i.shipCost - i.adCost - i.packaging;
  const profit = round2(beforePlan - planShare);
  return { revenue, processing, thirdParty, planShare, profit, totalCost: round2(revenue-profit), margin: pct(profit, revenue), monthlyProfit: round2(beforePlan * i.ordersPerMonth - i.planMonthly) };
}

// ---------- Break-even ----------
export type BreakEven = { possible: false } | { possible: true; units: number; revenue: number; contribution: number; contributionPct: number };
export function breakEven(fixed: number, price: number, variable: number, target: number): BreakEven {
  const contribution = round2(price - variable);
  if (!(contribution > 0)) return { possible: false };
  const units = Math.ceil((fixed + target) / contribution - 1e-9);
  return { possible: true, units: Math.max(0, units), revenue: round2(Math.max(0, units) * price), contribution, contributionPct: round2((contribution / price) * 100) };
}

export type RoasBreakEvenInput = { price: number; productCost: number; shipCost: number; feePct: number; feeFixed: number; otherCost: number; targetProfitPct: number };
export type RoasBreakEven = { possible: false; profitBeforeAds: number } | { possible: true; profitBeforeAds: number; marginPct: number; breakEvenRoas: number; breakEvenCpa: number; targetRoas: number | null; targetCpa: number | null };
export function roasBreakEven(i: RoasBreakEvenInput): RoasBreakEven {
  const fees = round2((i.price * i.feePct) / 100) + i.feeFixed;
  const profitBeforeAds = round2(i.price - i.productCost - i.shipCost - fees - i.otherCost);
  if (!(profitBeforeAds > 0)) return { possible: false, profitBeforeAds };
  const margin = profitBeforeAds / i.price;
  const t = i.targetProfitPct / 100;
  return {
    possible: true, profitBeforeAds,
    marginPct: round2(margin * 100),
    breakEvenRoas: round2(i.price / profitBeforeAds),
    breakEvenCpa: profitBeforeAds,
    targetRoas: t > 0 && margin > t ? round2(1 / (margin - t)) : null,
    targetCpa: t > 0 && margin > t ? round2(profitBeforeAds - i.price * t) : null,
  };
}

// ---------- VAT, sales tax, GST ----------
export type TaxMode = 'add' | 'remove';
export function taxCalc(amount: number, ratePct: number, mode: TaxMode) {
  if (mode === 'add') {
    const tax = round2((amount * ratePct) / 100);
    return { net: round2(amount), tax, gross: round2(amount + tax) };
  }
  const net = round2(amount / (1 + ratePct / 100));
  return { net, tax: round2(amount - net), gross: round2(amount) };
}
/** Splits tax into two halves that add up exactly (for CGST and SGST). */
export function splitTax(tax: number): { half1: number; half2: number } {
  const half1 = round2(tax / 2);
  return { half1, half2: round2(tax - half1) };
}

// ---------- Shipping ----------
export type ShippingInput = { length: number; width: number; height: number; weight: number; divisor: number; step: number; base: number; perUnit: number; handling: number };
export function shippingCost(i: ShippingInput) {
  const rawDimWeight = i.divisor > 0 ? (i.length * i.width * i.height) / i.divisor : 0;
  const rawChargeable = Math.max(i.weight, rawDimWeight);
  const dimWeight = r3(rawDimWeight);
  const chargeable = r3(rawChargeable);
  const billable = i.step > 0 ? r3(Math.ceil(rawChargeable / i.step - 1e-9) * i.step) : chargeable;
  const charge = round2(i.base + billable * i.perUnit + i.handling);
  return { dimWeight, chargeable, billable, charge, usesDimensional: rawDimWeight > i.weight };
}
