'use client';

import { useState } from 'react';
import { formatMoney } from '@/lib/finance/money';
import {
  amazonProfit, breakEven, ebayProfit, etsyProfit, roasBreakEven, shippingCost, shopifyProfit, splitTax, taxCalc, type TaxMode,
} from '@/lib/finance/seller';
import { Card, Field, num } from './CalcParts';
import { useScreen } from '@/i18n/Screen';

type FieldDef = { key: string; label: string; hint?: string; def?: string; required?: boolean; max?: number };
type Group = { title: string; fields: FieldDef[] };
type Row = { id: string; label: string; value: string; strong?: boolean };
type Computed = { rows: Row[]; error?: never } | { error: string; rows?: never };

const m = (n: number) => formatMoney(n);
const p = (n: number | null) => (n === null ? 'n/a' : `${n.toLocaleString('en-US', { maximumFractionDigits: 2 })}%`);

/** Shared layout: groups of number fields on the left, results on the right. Blank optional fields count as 0. */
function SimpleCalc({ groups, compute, note, emptyText, example = {} }: { groups: Group[]; compute: (v: Record<string, number>) => Computed; note?: string; emptyText?: string; example?: Record<string, string> }) {
  const all = groups.flatMap((g) => g.fields);
  const [vals, setVals] = useState<Record<string, string>>(() => Object.fromEntries(all.map((f) => [f.key, example[f.key] ?? f.def ?? ''])));
  let error = '';
  const parsed: Record<string, number> = {};
  let missing = false;
  for (const f of all) {
    const raw = vals[f.key] ?? '';
    const n = num(raw);
    if (raw.trim() === '') { if (f.required) missing = true; parsed[f.key] = 0; continue; }
    if (n === null) { error ||= `${f.label}: enter a number.`; continue; }
    if (n < 0) { error ||= `${f.label} cannot be negative.`; continue; }
    if (f.max !== undefined && n > f.max) { error ||= `${f.label} cannot be more than ${f.max}.`; continue; }
    parsed[f.key] = n;
  }
  const res = !error && !missing ? compute(parsed) : null;
  if (res && res.error) error = res.error;
  const rows = res && !res.error ? res.rows : null;
  return (
    <div className="calc-grid">
      <div>
        {groups.map((g) => (
          <Card key={g.title} title={g.title}>
            <div className="controls">
              {g.fields.map((f) => <Field key={f.key} label={f.label} hint={f.hint} value={vals[f.key] ?? ''} onChange={(v) => setVals({ ...vals, [f.key]: v })} />)}
            </div>
          </Card>
        ))}
      </div>
      <Card title="Your results">
        {error && <p className="error" role="status">{error}</p>}
        {rows ? (
          <dl className="result-list" role="status" aria-live="polite">
            {rows.map((r) => <div key={r.id}><dt>{r.label}</dt><dd data-testid={`r-${r.id}`}>{r.strong ? <strong>{r.value}</strong> : r.value}</dd></div>)}
          </dl>
        ) : !error && <p className="muted">{emptyText ?? 'Fill in the fields marked in the form to see your results.'}</p>}
        {note && <p className="muted"><small>{note}</small></p>}
      </Card>
    </div>
  );
}

export function EtsyFeeCalculator() {
  return (
    <SimpleCalc
      example={{ price: '25', itemCost: '7' }}
      note="Rates are the US seller rates Etsy listed in December 2026. They differ by country and change over time, so check Etsy's fee page and edit the fields. This counts one listing fee per sale."
      groups={[
        { title: 'Your sale', fields: [
          { key: 'price', label: 'Item price', required: true },
          { key: 'shipCharged', label: 'Shipping you charge the buyer' },
          { key: 'shipCost', label: 'Shipping you pay' },
          { key: 'itemCost', label: 'Cost of the item (materials, making)' },
        ] },
        { title: 'Etsy fee rates', fields: [
          { key: 'listingFee', label: 'Listing fee', def: '0.20' },
          { key: 'txnPct', label: 'Transaction fee (%)', def: '6.5', max: 100 },
          { key: 'procPct', label: 'Payment processing (%)', def: '3', max: 100 },
          { key: 'procFixed', label: 'Payment processing fixed fee', def: '0.25' },
          { key: 'offsitePct', label: 'Offsite Ads fee (%)', hint: '0 if not used; Etsy uses 12 or 15', def: '0', max: 100 },
          { key: 'offsiteCap', label: 'Offsite Ads fee cap per order', def: '100' },
        ] },
      ]}
      compute={(v) => {
        const r = etsyProfit({ price: v.price, shipCharged: v.shipCharged, shipCost: v.shipCost, itemCost: v.itemCost, listingFee: v.listingFee, txnPct: v.txnPct, procPct: v.procPct, procFixed: v.procFixed, offsitePct: v.offsitePct, offsiteCap: v.offsiteCap });
        return { rows: [
          { id: 'revenue', label: 'Buyer pays you', value: m(r.revenue) },
          { id: 'listing', label: 'Listing fee', value: m(r.listing) },
          { id: 'transaction', label: 'Transaction fee', value: m(r.transaction) },
          { id: 'processing', label: 'Payment processing', value: m(r.processing) },
          { id: 'offsite', label: 'Offsite Ads fee', value: m(r.offsite) },
          { id: 'fees', label: 'Total Etsy fees', value: m(r.totalFees) },
          { id: 'profit', label: 'Your profit', value: m(r.profit), strong: true },
          { id: 'margin', label: 'Profit margin', value: p(r.margin) },
        ] };
      }}
    />
  );
}

export function EbayFeeCalculator() {
  return (
    <SimpleCalc
      example={{ price: '40', itemCost: '15' }}
      note="The defaults are eBay's standard US rate for most categories as listed in December 2026. Rates vary by category and Store subscription, so check eBay's fee page and edit the fields. The ad fee is worked out on the item price."
      groups={[
        { title: 'Your sale', fields: [
          { key: 'price', label: 'Item price', required: true },
          { key: 'shipCharged', label: 'Shipping you charge the buyer' },
          { key: 'taxPct', label: 'Buyer sales tax (%)', hint: 'eBay charges its fee on the total including tax', def: '0', max: 100 },
          { key: 'itemCost', label: 'What the item cost you' },
          { key: 'shipCost', label: 'Shipping you pay' },
        ] },
        { title: 'eBay fee rates', fields: [
          { key: 'fvfPct', label: 'Final value fee (%)', def: '13.6', max: 100 },
          { key: 'tierAbove', label: 'Lower rate applies above this total', def: '7500' },
          { key: 'tierPct', label: 'Rate above that (%)', def: '2.35', max: 100 },
          { key: 'perOrderLow', label: 'Per-order fee, orders up to 10', def: '0.30' },
          { key: 'perOrderHigh', label: 'Per-order fee, orders over 10', def: '0.40' },
          { key: 'adPct', label: 'Promoted Listings ad rate (%)', def: '0', max: 100 },
        ] },
      ]}
      compute={(v) => {
        const r = ebayProfit({ price: v.price, shipCharged: v.shipCharged, taxPct: v.taxPct, fvfPct: v.fvfPct, tierAbove: v.tierAbove, tierPct: v.tierPct, perOrderLow: v.perOrderLow, perOrderHigh: v.perOrderHigh, adPct: v.adPct, itemCost: v.itemCost, shipCost: v.shipCost });
        return { rows: [
          { id: 'buyerTotal', label: 'Buyer total (fee base)', value: m(r.buyerTotal) },
          { id: 'finalValue', label: 'Final value fee', value: m(r.finalValue) },
          { id: 'perOrder', label: 'Per-order fee', value: m(r.perOrder) },
          { id: 'ads', label: 'Ad fee', value: m(r.ads) },
          { id: 'fees', label: 'Total eBay fees', value: m(r.totalFees) },
          { id: 'profit', label: 'Your profit', value: m(r.profit), strong: true },
          { id: 'margin', label: 'Profit margin', value: p(r.margin) },
        ] };
      }}
    />
  );
}

export function AmazonFbaCalculator() {
  return (
    <SimpleCalc
      example={{ price: '30', itemCost: '8', fbaFee: '4.50' }}
      note="Amazon's referral fee depends on the category, and the FBA fee on the size and weight of the product, so look both up in Amazon's fee schedule or Seller Central and enter them. 15% is only a starting value."
      groups={[
        { title: 'Your product', fields: [
          { key: 'price', label: 'Selling price', required: true },
          { key: 'itemCost', label: 'Cost of the product (per unit)' },
          { key: 'inbound', label: 'Shipping to Amazon (per unit)' },
          { key: 'storage', label: 'Storage fees (per unit)' },
          { key: 'adCost', label: 'Advertising (per unit sold)' },
          { key: 'other', label: 'Other costs (per unit)' },
        ] },
        { title: 'Amazon fees', fields: [
          { key: 'referralPct', label: 'Referral fee (%)', def: '15', max: 100 },
          { key: 'fbaFee', label: 'FBA fulfilment fee (per unit)', required: true },
        ] },
      ]}
      compute={(v) => {
        const r = amazonProfit({ price: v.price, itemCost: v.itemCost, referralPct: v.referralPct, fbaFee: v.fbaFee, inbound: v.inbound, storage: v.storage, adCost: v.adCost, other: v.other });
        return { rows: [
          { id: 'referral', label: 'Referral fee', value: m(r.referral) },
          { id: 'fees', label: 'Amazon fees (referral + FBA)', value: m(r.totalFees) },
          { id: 'profit', label: 'Profit per unit', value: m(r.profit), strong: true },
          { id: 'margin', label: 'Profit margin', value: p(r.margin) },
          { id: 'roi', label: 'ROI on product cost', value: p(r.roi) },
          { id: 'breakEven', label: 'Break-even price', value: r.breakEvenPrice === null ? 'n/a' : m(r.breakEvenPrice) },
        ] };
      }}
    />
  );
}

export function ShopifyProfitCalculator() {
  return (
    <SimpleCalc
      example={{ price: '50', itemCost: '18', adCost: '10' }}
      note="The card rate is Shopify's US online rate on the Basic plan (2.9% + 0.30) as listed in December 2026. Your rate depends on your plan and country, so check your Shopify settings and edit the fields. Use the third-party field if you also use a payment provider other than Shopify Payments."
      groups={[
        { title: 'One order', fields: [
          { key: 'price', label: 'Product price', required: true },
          { key: 'discountPct', label: 'Discount (%)', def: '0', max: 100 },
          { key: 'shipCharged', label: 'Shipping you charge' },
          { key: 'shipCost', label: 'Shipping you pay' },
          { key: 'itemCost', label: 'Product cost' },
          { key: 'packaging', label: 'Packaging' },
          { key: 'adCost', label: 'Ad cost per order' },
        ] },
        { title: 'Shopify costs', fields: [
          { key: 'payPct', label: 'Card rate (%)', def: '2.9', max: 100 },
          { key: 'payFixed', label: 'Card fixed fee per order', def: '0.30' },
          { key: 'thirdPartyPct', label: 'Third-party gateway fee (%)', def: '0', max: 100 },
          { key: 'planMonthly', label: 'Monthly plan price', def: '39' },
          { key: 'ordersPerMonth', label: 'Orders per month', def: '100' },
        ] },
      ]}
      compute={(v) => {
        const r = shopifyProfit({ price: v.price, discountPct: v.discountPct, shipCharged: v.shipCharged, shipCost: v.shipCost, itemCost: v.itemCost, payPct: v.payPct, payFixed: v.payFixed, thirdPartyPct: v.thirdPartyPct, adCost: v.adCost, packaging: v.packaging, planMonthly: v.planMonthly, ordersPerMonth: v.ordersPerMonth });
        return { rows: [
          { id: 'revenue', label: 'Customer pays', value: m(r.revenue) },
          { id: 'processing', label: 'Card processing', value: m(r.processing) },
          { id: 'thirdParty', label: 'Third-party fee', value: m(r.thirdParty) },
          { id: 'plan', label: 'Plan cost per order', value: m(r.planShare) },
          { id: 'profit', label: 'Profit per order', value: m(r.profit), strong: true },
          { id: 'margin', label: 'Profit margin', value: p(r.margin) },
          { id: 'monthly', label: 'Profit per month', value: m(r.monthlyProfit) },
        ] };
      }}
    />
  );
}

export function BreakEvenCalculator() {
  return (
    <SimpleCalc
      example={{ fixed: '5000', price: '25', variable: '10' }}
      groups={[{ title: 'Your business', fields: [
        { key: 'fixed', label: 'Fixed costs (rent, software, salaries)', hint: 'for the period', required: true },
        { key: 'price', label: 'Selling price per unit', required: true },
        { key: 'variable', label: 'Variable cost per unit', hint: 'materials, shipping, fees', required: true },
        { key: 'target', label: 'Profit you want', hint: 'optional, for the same period' },
      ] }]}
      compute={(v) => {
        const r = breakEven(v.fixed, v.price, v.variable, v.target);
        if (!r.possible) return { error: 'The selling price must be higher than the variable cost per unit, or you can never break even.' };
        return { rows: [
          { id: 'units', label: v.target > 0 ? 'Units to reach your profit goal' : 'Break-even units', value: r.units.toLocaleString('en-US'), strong: true },
          { id: 'revenue', label: 'Sales needed', value: m(r.revenue) },
          { id: 'contribution', label: 'Contribution per unit', value: m(r.contribution) },
          { id: 'contributionPct', label: 'Contribution margin', value: p(r.contributionPct) },
        ] };
      }}
    />
  );
}

export function RoasBreakEvenCalculator() {
  return (
    <SimpleCalc
      example={{ price: '50', productCost: '20' }}
      groups={[{ title: 'One order', fields: [
        { key: 'price', label: 'Selling price (what the customer pays)', required: true },
        { key: 'productCost', label: 'Product cost', required: true },
        { key: 'shipCost', label: 'Shipping and packaging you pay' },
        { key: 'feePct', label: 'Payment or marketplace fee (%)', def: '0', max: 100 },
        { key: 'feeFixed', label: 'Fixed fee per order' },
        { key: 'otherCost', label: 'Other costs per order' },
        { key: 'targetProfitPct', label: 'Profit you want after ads (%)', hint: 'optional', max: 100 },
      ] }]}
      compute={(v) => {
        const r = roasBreakEven({ price: v.price, productCost: v.productCost, shipCost: v.shipCost, feePct: v.feePct, feeFixed: v.feeFixed, otherCost: v.otherCost, targetProfitPct: v.targetProfitPct });
        if (!r.possible) return { error: `This product makes ${m(r.profitBeforeAds)} per order before ads, so ads can never break even. Raise the price or cut costs.` };
        const rows: Row[] = [
          { id: 'profitBeforeAds', label: 'Profit per order before ads', value: m(r.profitBeforeAds) },
          { id: 'margin', label: 'Margin before ads', value: p(r.marginPct) },
          { id: 'breakEvenRoas', label: 'Break-even ROAS', value: `${r.breakEvenRoas.toLocaleString('en-US')}x`, strong: true },
          { id: 'breakEvenCpa', label: 'Break-even cost per order', value: m(r.breakEvenCpa) },
        ];
        if (v.targetProfitPct > 0) {
          if (r.targetRoas === null || r.targetCpa === null) return { error: 'The profit you want is higher than the margin before ads, so no ad spend can reach it.' };
          rows.push({ id: 'targetRoas', label: `ROAS needed for ${v.targetProfitPct}% profit`, value: `${r.targetRoas.toLocaleString('en-US')}x`, strong: true });
          rows.push({ id: 'targetCpa', label: 'Highest cost per order for that profit', value: m(r.targetCpa) });
        }
        return { rows };
      }}
    />
  );
}

/** Used by the VAT, sales tax and GST pages: add tax to a price, or take it out of a price that already includes it. */
function TaxCalculator({ kind, presets, splitLabels, defaultRate }: { kind: 'vat' | 'salesTax' | 'gst'; presets: number[]; splitLabels?: [string, string]; defaultRate: string }) {
  const { s } = useScreen();
  // s('tax.name.vat') s('tax.name.salesTax') s('tax.name.gst')
  const taxName = s(`tax.name.${kind}`);
  const amountLabel = s('tax.price');
  const [mode, setMode] = useState<TaxMode>('add');
  const [amount, setAmount] = useState('100');
  const [rate, setRate] = useState(defaultRate);
  const [split, setSplit] = useState(false);
  const a = num(amount), r = num(rate);
  let error = '';
  if (a !== null && a < 0) error = s('tax.error.negative');
  else if (rate.trim() !== '' && (r === null || r < 0 || r > 100)) error = s('tax.error.rate', { tax: taxName });
  const res = a !== null && r !== null && !error ? taxCalc(a, r, mode) : null;
  const halves = res && splitLabels && split ? splitTax(res.tax) : null;
  return (
    <div className="calc-grid">
      <Card title={s('tax.card.amount')}>
        <fieldset className="checks"><legend>{s('tax.mode.legend')}</legend>
          <label className="check"><input type="radio" name="tax-mode" checked={mode === 'add'} onChange={() => setMode('add')} /> {s('tax.mode.add', { tax: taxName })}</label>
          <label className="check"><input type="radio" name="tax-mode" checked={mode === 'remove'} onChange={() => setMode('remove')} /> {s('tax.mode.remove', { tax: taxName })}</label>
        </fieldset>
        <div className="controls">
          <Field label={mode === 'add' ? s('tax.amountWithout', { label: amountLabel, tax: taxName }) : s('tax.amountWith', { label: amountLabel, tax: taxName })} value={amount} onChange={setAmount} />
          <Field label={s('tax.rate', { tax: taxName })} value={rate} onChange={setRate} />
        </div>
        <div className="actions" aria-label={s('tax.commonRates')}>
          {presets.map((x) => <button key={x} type="button" className="btn btn-quiet" onClick={() => setRate(String(x))}>{x}%</button>)}
        </div>
        {splitLabels && <label className="check"><input type="checkbox" checked={split} onChange={(e) => setSplit(e.target.checked)} /> {s('tax.split', { a: splitLabels[0], b: splitLabels[1] })}</label>}
        {error && <p className="error" role="status">{error}</p>}
        <p className="muted"><small>{s('tax.note')}</small></p>
      </Card>
      <Card title={s('tax.card.results')}>
        {res ? (
          <dl className="result-list" role="status" aria-live="polite">
            <div><dt>{s('tax.priceWithout', { tax: taxName })}</dt><dd data-testid="r-net">{m(res.net)}</dd></div>
            <div><dt>{s('tax.taxAmount', { tax: taxName })}</dt><dd data-testid="r-tax">{m(res.tax)}</dd></div>
            {halves && splitLabels && <><div><dt>{splitLabels[0]}</dt><dd data-testid="r-half1">{m(halves.half1)}</dd></div><div><dt>{splitLabels[1]}</dt><dd data-testid="r-half2">{m(halves.half2)}</dd></div></>}
            <div><dt>{s('tax.priceWith', { tax: taxName })}</dt><dd data-testid="r-gross"><strong>{m(res.gross)}</strong></dd></div>
          </dl>
        ) : <p className="muted">{s('tax.enterAmount')}</p>}
      </Card>
    </div>
  );
}
export const VatCalculator = () => <TaxCalculator kind="vat" presets={[5, 10, 20, 23]} defaultRate="20" />;
export const SalesTaxCalculator = () => <TaxCalculator kind="salesTax" presets={[4, 6, 7, 8.25, 10]} defaultRate="7" />;
export const GstCalculator = () => <TaxCalculator kind="gst" presets={[5, 10, 15, 18]} splitLabels={['CGST', 'SGST']} defaultRate="18" />;

export function ShippingCostCalculator() {
  const [system, setSystem] = useState<'metric' | 'imperial'>('metric');
  const [v, setV] = useState({ length: '', width: '', height: '', weight: '', divisor: '5000', step: '0.5', base: '', perUnit: '', handling: '' });
  const set = (k: keyof typeof v) => (x: string) => setV({ ...v, [k]: x });
  const metric = system === 'metric';
  const switchTo = (s: 'metric' | 'imperial') => { setSystem(s); setV({ ...v, divisor: s === 'metric' ? '5000' : '139', step: s === 'metric' ? '0.5' : '1' }); };
  const n = (k: keyof typeof v) => num(v[k]);
  const len = n('length'), wid = n('width'), hei = n('height'), wt = n('weight'), div = n('divisor'), st = n('step');
  const rate = n('perUnit');
  let error = '';
  for (const [k, label] of [['length', 'Length'], ['width', 'Width'], ['height', 'Height'], ['weight', 'Weight'], ['divisor', 'Divisor'], ['step', 'Round up to'], ['base', 'Base fee'], ['perUnit', 'Rate'], ['handling', 'Handling fee']] as const) {
    const x = n(k);
    if (v[k].trim() !== '' && (x === null || x < 0)) { error ||= `${label} must be zero or more.`; }
  }
  const ready = !error && len !== null && wid !== null && hei !== null && wt !== null && rate !== null;
  if (ready && !(div !== null && div > 0)) error = 'The divisor must be above zero.';
  const r = ready && !error ? shippingCost({ length: len, width: wid, height: hei, weight: wt, divisor: div ?? 0, step: st ?? 0, base: n('base') ?? 0, perUnit: rate, handling: n('handling') ?? 0 }) : null;
  const u = metric ? 'kg' : 'lb', d = metric ? 'cm' : 'in';
  return (
    <div className="calc-grid">
      <div>
        <Card title="Your parcel">
          <fieldset className="checks"><legend>Units</legend>
            <label className="check"><input type="radio" name="ship-system" checked={metric} onChange={() => switchTo('metric')} /> Centimetres and kilograms</label>
            <label className="check"><input type="radio" name="ship-system" checked={!metric} onChange={() => switchTo('imperial')} /> Inches and pounds</label>
          </fieldset>
          <div className="controls">
            <Field label={`Length (${d})`} value={v.length} onChange={set('length')} />
            <Field label={`Width (${d})`} value={v.width} onChange={set('width')} />
            <Field label={`Height (${d})`} value={v.height} onChange={set('height')} />
            <Field label={`Weight (${u})`} value={v.weight} onChange={set('weight')} />
          </div>
        </Card>
        <Card title="Your carrier's rates">
          <div className="controls">
            <Field label={`Volumetric divisor`} hint={metric ? '5000 is common' : '139 is common'} value={v.divisor} onChange={set('divisor')} />
            <Field label={`Round weight up to (${u})`} hint="0 for no rounding" value={v.step} onChange={set('step')} />
            <Field label="Base fee per parcel" value={v.base} onChange={set('base')} />
            <Field label={`Rate per ${u}`} value={v.perUnit} onChange={set('perUnit')} />
            <Field label="Handling or packaging fee" value={v.handling} onChange={set('handling')} />
          </div>
          <p className="muted"><small>Carriers each have their own rates and rules. Enter the figures from your carrier&apos;s rate card; this calculator does the arithmetic and does not know real carrier prices.</small></p>
        </Card>
      </div>
      <Card title="Your results">
        {error && <p className="error" role="status">{error}</p>}
        {r ? (
          <dl className="result-list" role="status" aria-live="polite">
            <div><dt>Volumetric weight</dt><dd data-testid="r-dim">{r.dimWeight} {u}</dd></div>
            <div><dt>Weight used by the carrier</dt><dd data-testid="r-chargeable">{r.chargeable} {u} ({r.usesDimensional ? 'volumetric' : 'actual'})</dd></div>
            <div><dt>Billed weight</dt><dd data-testid="r-billable">{r.billable} {u}</dd></div>
            <div><dt>Shipping cost</dt><dd data-testid="r-charge"><strong>{m(r.charge)}</strong></dd></div>
          </dl>
        ) : !error && <p className="muted">Enter the parcel size, weight and your carrier&apos;s rate.</p>}
      </Card>
    </div>
  );
}
