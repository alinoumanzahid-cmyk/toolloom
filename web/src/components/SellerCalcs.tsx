'use client';

import { useState } from 'react';
import { ACCOUNT_CURRENCIES, formatAccountMoney, formatMoney } from '@/lib/finance/money';
import {
  amazonProfit, breakEven, ebayProfit, etsyProfit, roasBreakEven, shippingCost, shopifyProfit, splitTax, taxCalc, type TaxMode,
} from '@/lib/finance/seller';
import { Card, Field, num } from './CalcParts';
import { Regional, useMoney } from './Regional';
import type { Region } from '@/lib/region';
import { useScreen } from '@/i18n/Screen';

type FieldDef = { key: string; label: string; hint?: string; def?: string; required?: boolean; max?: number };
type Group = { title: string; fields: FieldDef[] };
type Row = { id: string; label: string; value: string; strong?: boolean };
type Computed = { rows: Row[]; error?: never } | { error: string; rows?: never };

const fmtPct = (n: number | null, na: string) => (n === null ? na : `${n.toLocaleString('en-US', { maximumFractionDigits: 2 })}%`);

/** Shared layout: groups of number fields on the left, results on the right. Blank optional fields count as 0. */
function SimpleCalc({ groups, compute, note, emptyText, example = {} }: { groups: Group[]; compute: (v: Record<string, number>, money: (n: number) => string) => Computed; note?: string; emptyText?: string; example?: Record<string, string> }) {
  const { s, locale } = useScreen();
  const [currency, setCurrency] = useState('');
  const money = (value: number) => currency ? formatAccountMoney(value,locale,currency) : formatMoney(value);
  const all = groups.flatMap((g) => g.fields);
  const [vals, setVals] = useState<Record<string, string>>(() => Object.fromEntries(all.map((f) => [f.key, example[f.key] ?? f.def ?? ''])));
  let error = '';
  const parsed: Record<string, number> = {};
  let missing = false;
  for (const f of all) {
    const raw = vals[f.key] ?? '';
    const n = num(raw);
    if (raw.trim() === '') { if (f.required) missing = true; parsed[f.key] = 0; continue; }
    if (n === null) { error ||= s('error.number', { label: f.label }); continue; }
    if (n < 0) { error ||= s('error.negative', { label: f.label }); continue; }
    if (f.max !== undefined && n > f.max) { error ||= s('error.max', { label: f.label, max: f.max }); continue; }
    parsed[f.key] = n;
  }
  const res = !error && !missing ? compute(parsed,money) : null;
  if (res && res.error) error = res.error;
  const rows = res && !res.error ? res.rows : null;
  function download() {
    const quote = (value: string) => '"' + value.replaceAll('"','""') + '"';
    const csv = [['Metric','Value'], ...((rows ?? []).map(row=>[row.label,row.value]))].map(row=>row.map(quote).join(',')).join('\n');
    const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
    const link=document.createElement('a'); link.href=url; link.download='calculation.csv'; link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  return (
    <div className="calc-grid">
      <div>
        <label className="field"><span>{s('forex.currency')}</span><select value={currency} onChange={event=>setCurrency(event.target.value)}><option value="">{s('loan.currencyDefault')}</option>{ACCOUNT_CURRENCIES.map(code=><option key={code}>{code}</option>)}</select></label>
        {groups.map((g) => (
          <Card key={g.title} title={g.title}>
            <div className="controls">
              {g.fields.map((f) => <Field key={f.key} label={f.label} hint={f.hint} value={vals[f.key] ?? ''} onChange={(v) => setVals({ ...vals, [f.key]: v })} />)}
            </div>
          </Card>
        ))}
      </div>
      <Card title={s('results')}>
        {error && <p className="error" role="status">{error}</p>}
        {rows ? (
          <dl className="result-list" role="status" aria-live="polite">
            {rows.map((r) => <div key={r.id}><dt>{r.label}</dt><dd data-testid={`r-${r.id}`}>{r.strong ? <strong>{r.value}</strong> : r.value}</dd></div>)}
          </dl>
        ) : !error && <p className="muted">{emptyText ?? s('empty')}</p>}
        {rows && <div className="actions"><button type="button" className="btn" onClick={download}>{s('common.download')} CSV</button></div>}
        {note && <p className="muted"><small>{note}</small></p>}
      </Card>
    </div>
  );
}

export function EtsyFeeCalculator() {
  const { s } = useScreen();
  const pct = (n: number | null) => fmtPct(n, s('na'));
  return (
    <SimpleCalc
      example={{ price: '25', itemCost: '7' }}
      note={s('note')}
      groups={[
        { title: s('group.sale'), fields: [
          { key: 'price', label: s('field.price'), required: true },
          { key: 'shipCharged', label: s('field.shipCharged') },
          { key: 'shipCost', label: s('field.shipCost') },
          { key: 'itemCost', label: s('field.itemCost') },
        ] },
        { title: s('group.rates'), fields: [
          { key: 'listingFee', label: s('field.listingFee'), def: '0.20' },
          { key: 'txnPct', label: s('field.txnPct'), def: '6.5', max: 100 },
          { key: 'procPct', label: s('field.procPct'), def: '3', max: 100 },
          { key: 'procFixed', label: s('field.procFixed'), def: '0.25' },
          { key: 'offsitePct', label: s('field.offsitePct'), hint: s('field.offsitePct.hint'), def: '0', max: 100 },
          { key: 'offsiteCap', label: s('field.offsiteCap'), def: '100' },
        ] },
      ]}
      compute={(v,m) => {
        const r = etsyProfit({ price: v.price, shipCharged: v.shipCharged, shipCost: v.shipCost, itemCost: v.itemCost, listingFee: v.listingFee, txnPct: v.txnPct, procPct: v.procPct, procFixed: v.procFixed, offsitePct: v.offsitePct, offsiteCap: v.offsiteCap });
        return { rows: [
          { id: 'revenue', label: s('row.revenue'), value: m(r.revenue) },
          { id: 'listing', label: s('row.listing'), value: m(r.listing) },
          { id: 'transaction', label: s('row.transaction'), value: m(r.transaction) },
          { id: 'processing', label: s('row.processing'), value: m(r.processing) },
          { id: 'offsite', label: s('row.offsite'), value: m(r.offsite) },
          { id: 'fees', label: s('row.fees'), value: m(r.totalFees) },
          { id: 'profit', label: s('row.profit'), value: m(r.profit), strong: true },
          { id: 'totalCost', label: s('merchant.totalCost'), value: m(r.totalCost) },
          { id: 'margin', label: s('row.margin'), value: pct(r.margin) },
        ] };
      }}
    />
  );
}

export function EbayFeeCalculator() {
  const { s } = useScreen();
  const pct = (n: number | null) => fmtPct(n, s('na'));
  return (
    <SimpleCalc
      example={{ price: '40', itemCost: '15' }}
      note={s('note')}
      groups={[
        { title: s('group.sale'), fields: [
          { key: 'price', label: s('field.price'), required: true },
          { key: 'shipCharged', label: s('field.shipCharged') },
          { key: 'taxPct', label: s('field.taxPct'), hint: s('field.taxPct.hint'), def: '0', max: 100 },
          { key: 'itemCost', label: s('field.itemCost') },
          { key: 'shipCost', label: s('field.shipCost') },
        ] },
        { title: s('group.rates'), fields: [
          { key: 'fvfPct', label: s('field.fvfPct'), def: '13.6', max: 100 },
          { key: 'tierAbove', label: s('field.tierAbove'), def: '7500' },
          { key: 'tierPct', label: s('field.tierPct'), def: '2.35', max: 100 },
          { key: 'perOrderLow', label: s('field.perOrderLow'), def: '0.30' },
          { key: 'perOrderHigh', label: s('field.perOrderHigh'), def: '0.40' },
          { key: 'adPct', label: s('field.adPct'), def: '0', max: 100 },
        ] },
      ]}
      compute={(v,m) => {
        const r = ebayProfit({ price: v.price, shipCharged: v.shipCharged, taxPct: v.taxPct, fvfPct: v.fvfPct, tierAbove: v.tierAbove, tierPct: v.tierPct, perOrderLow: v.perOrderLow, perOrderHigh: v.perOrderHigh, adPct: v.adPct, itemCost: v.itemCost, shipCost: v.shipCost });
        return { rows: [
          { id: 'buyerTotal', label: s('row.buyerTotal'), value: m(r.buyerTotal) },
          { id: 'finalValue', label: s('row.finalValue'), value: m(r.finalValue) },
          { id: 'perOrder', label: s('row.perOrder'), value: m(r.perOrder) },
          { id: 'ads', label: s('row.ads'), value: m(r.ads) },
          { id: 'fees', label: s('row.fees'), value: m(r.totalFees) },
          { id: 'profit', label: s('row.profit'), value: m(r.profit), strong: true },
          { id: 'totalCost', label: s('merchant.totalCost'), value: m(r.totalCost) },
          { id: 'margin', label: s('row.margin'), value: pct(r.margin) },
        ] };
      }}
    />
  );
}

export function AmazonFbaCalculator() {
  const { s } = useScreen();
  const pct = (n: number | null) => fmtPct(n, s('na'));
  return (
    <SimpleCalc
      example={{ price: '30', itemCost: '8', fbaFee: '4.50' }}
      note={s('note')}
      groups={[
        { title: s('group.product'), fields: [
          { key: 'price', label: s('field.price'), required: true },
          { key: 'itemCost', label: s('field.itemCost') },
          { key: 'inbound', label: s('field.inbound') },
          { key: 'storage', label: s('field.storage') },
          { key: 'adCost', label: s('field.adCost') },
          { key: 'other', label: s('field.other') },
        ] },
        { title: s('group.fees'), fields: [
          { key: 'referralPct', label: s('field.referralPct'), def: '15', max: 100 },
          { key: 'fbaFee', label: s('field.fbaFee'), required: true },
        ] },
      ]}
      compute={(v,m) => {
        const r = amazonProfit({ price: v.price, itemCost: v.itemCost, referralPct: v.referralPct, fbaFee: v.fbaFee, inbound: v.inbound, storage: v.storage, adCost: v.adCost, other: v.other });
        return { rows: [
          { id: 'referral', label: s('row.referral'), value: m(r.referral) },
          { id: 'fees', label: s('row.fees'), value: m(r.totalFees) },
          { id: 'profit', label: s('row.profit'), value: m(r.profit), strong: true },
          { id: 'totalCost', label: s('merchant.totalCost'), value: m(r.totalCost) },
          { id: 'margin', label: s('row.margin'), value: pct(r.margin) },
          { id: 'roi', label: s('row.roi'), value: pct(r.roi) },
          { id: 'breakEven', label: s('row.breakEven'), value: r.breakEvenPrice === null ? s('na') : m(r.breakEvenPrice) },
        ] };
      }}
    />
  );
}

export function ShopifyProfitCalculator() {
  const { s } = useScreen();
  const pct = (n: number | null) => fmtPct(n, s('na'));
  return (
    <SimpleCalc
      example={{ price: '50', itemCost: '18', adCost: '10' }}
      note={s('note')}
      groups={[
        { title: s('group.order'), fields: [
          { key: 'price', label: s('field.price'), required: true },
          { key: 'discountPct', label: s('field.discountPct'), def: '0', max: 100 },
          { key: 'shipCharged', label: s('field.shipCharged') },
          { key: 'shipCost', label: s('field.shipCost') },
          { key: 'itemCost', label: s('field.itemCost') },
          { key: 'packaging', label: s('field.packaging') },
          { key: 'adCost', label: s('field.adCost') },
        ] },
        { title: s('group.costs'), fields: [
          { key: 'payPct', label: s('field.payPct'), def: '2.9', max: 100 },
          { key: 'payFixed', label: s('field.payFixed'), def: '0.30' },
          { key: 'thirdPartyPct', label: s('field.thirdPartyPct'), def: '0', max: 100 },
          { key: 'planMonthly', label: s('field.planMonthly'), def: '39' },
          { key: 'ordersPerMonth', label: s('field.ordersPerMonth'), def: '100' },
        ] },
      ]}
      compute={(v,m) => {
        const r = shopifyProfit({ price: v.price, discountPct: v.discountPct, shipCharged: v.shipCharged, shipCost: v.shipCost, itemCost: v.itemCost, payPct: v.payPct, payFixed: v.payFixed, thirdPartyPct: v.thirdPartyPct, adCost: v.adCost, packaging: v.packaging, planMonthly: v.planMonthly, ordersPerMonth: v.ordersPerMonth });
        return { rows: [
          { id: 'revenue', label: s('row.revenue'), value: m(r.revenue) },
          { id: 'processing', label: s('row.processing'), value: m(r.processing) },
          { id: 'thirdParty', label: s('row.thirdParty'), value: m(r.thirdParty) },
          { id: 'plan', label: s('row.plan'), value: m(r.planShare) },
          { id: 'profit', label: s('row.profit'), value: m(r.profit), strong: true },
          { id: 'totalCost', label: s('merchant.totalCost'), value: m(r.totalCost) },
          { id: 'margin', label: s('row.margin'), value: pct(r.margin) },
          { id: 'monthly', label: s('row.monthly'), value: m(r.monthlyProfit) },
        ] };
      }}
    />
  );
}

export function BreakEvenCalculator() {
  const { s } = useScreen();
  const pct = (n: number | null) => fmtPct(n, s('na'));
  return (
    <SimpleCalc
      example={{ fixed: '5000', price: '25', variable: '10' }}
      groups={[{ title: s('group.business'), fields: [
        { key: 'fixed', label: s('field.fixed'), hint: s('field.fixed.hint'), required: true },
        { key: 'price', label: s('field.price'), required: true },
        { key: 'variable', label: s('field.variable'), hint: s('field.variable.hint'), required: true },
        { key: 'target', label: s('field.target'), hint: s('field.target.hint') },
        { key: 'expectedUnits', label: s('merchant.expectedUnits') },
      ] }]}
      compute={(v,m) => {
        const r = breakEven(v.fixed, v.price, v.variable, v.target);
        if (!r.possible) return { error: s('error.impossible') };
        return { rows: [
          { id: 'units', label: v.target > 0 ? s('row.unitsGoal') : s('row.units'), value: r.units.toLocaleString('en-US'), strong: true },
          { id: 'revenue', label: s('row.revenue'), value: m(r.revenue) },
          { id: 'contribution', label: s('row.contribution'), value: m(r.contribution) },
          { id: 'contributionPct', label: s('row.contributionPct'), value: pct(r.contributionPct) },
          ...(v.expectedUnits >= 1 ? [{ id: 'expectedProfit', label: s('merchant.expectedProfit'), value: m(r.contribution * Math.floor(v.expectedUnits) - v.fixed) }] : []),
        ] };
      }}
    />
  );
}

export function RoasBreakEvenCalculator() {
  const { s } = useScreen();
  const pct = (n: number | null) => fmtPct(n, s('na'));
  return (
    <SimpleCalc
      example={{ price: '50', productCost: '20' }}
      groups={[{ title: s('group.order'), fields: [
        { key: 'price', label: s('field.price'), required: true },
        { key: 'productCost', label: s('field.productCost'), required: true },
        { key: 'shipCost', label: s('field.shipCost') },
        { key: 'feePct', label: s('field.feePct'), def: '0', max: 100 },
        { key: 'feeFixed', label: s('field.feeFixed') },
        { key: 'otherCost', label: s('field.otherCost') },
        { key: 'targetProfitPct', label: s('field.targetProfitPct'), hint: s('field.targetProfitPct.hint'), max: 100 },
      ] }]}
      compute={(v,m) => {
        const r = roasBreakEven({ price: v.price, productCost: v.productCost, shipCost: v.shipCost, feePct: v.feePct, feeFixed: v.feeFixed, otherCost: v.otherCost, targetProfitPct: v.targetProfitPct });
        if (!r.possible) return { error: s('error.impossible', { amount: m(r.profitBeforeAds) }) };
        const rows: Row[] = [
          { id: 'profitBeforeAds', label: s('row.profitBeforeAds'), value: m(r.profitBeforeAds) },
          { id: 'margin', label: s('row.margin'), value: pct(r.marginPct) },
          { id: 'breakEvenRoas', label: s('row.breakEvenRoas'), value: `${r.breakEvenRoas.toLocaleString('en-US')}x`, strong: true },
          { id: 'breakEvenCpa', label: s('row.breakEvenCpa'), value: m(r.breakEvenCpa) },
        ];
        if (v.targetProfitPct > 0) {
          if (r.targetRoas === null || r.targetCpa === null) return { error: s('error.targetTooHigh') };
          rows.push({ id: 'targetRoas', label: s('row.targetRoas', { pct: v.targetProfitPct }), value: `${r.targetRoas.toLocaleString('en-US')}x`, strong: true });
          rows.push({ id: 'targetCpa', label: s('row.targetCpa'), value: m(r.targetCpa) });
        }
        return { rows };
      }}
    />
  );
}

/** Used by the VAT, sales tax and GST pages: add tax to a price, or take it out of a price that already includes it. */
function TaxCalculator({ kind, presets, splitLabels, defaultRate }: { kind: 'vat' | 'salesTax' | 'gst'; presets: number[]; splitLabels?: [string, string]; defaultRate: string }) {
  const { s,locale } = useScreen();
  const [currency,setCurrency] = useState('');
  const [quantity,setQuantity] = useState('1');
  // s('tax.name.vat') s('tax.name.salesTax') s('tax.name.gst')
  const taxName = s(`tax.name.${kind}`);
  const regionalMoney = useMoney();
  const money = (value:number)=>currency?formatAccountMoney(value,locale,currency):regionalMoney(value);
  const amountLabel = s('tax.price');
  const [mode, setMode] = useState<TaxMode>('add');
  const [amount, setAmount] = useState('100');
  const [rate, setRate] = useState(defaultRate);
  const [split, setSplit] = useState(false);
  const a = num(amount), r = num(rate), qty = num(quantity);
  let error = '';
  if (qty===null || !Number.isInteger(qty) || qty<1 || qty>1e6) error = s('merchant.quantityError');
  else if (a !== null && a < 0) error = s('tax.error.negative');
  else if (rate.trim() !== '' && (r === null || r < 0 || r > 100)) error = s('tax.error.rate', { tax: taxName });
  const res = a !== null && r !== null && !error ? taxCalc(a * qty!, r, mode) : null;
  const halves = res && splitLabels && split ? splitTax(res.tax) : null;
  return (
    <div className="calc-grid">
      <Card title={s('tax.card.amount')}>
        <fieldset className="checks"><legend>{s('tax.mode.legend')}</legend>
          <label className="check"><input type="radio" name="tax-mode" checked={mode === 'add'} onChange={() => setMode('add')} /> {s('tax.mode.add', { tax: taxName })}</label>
          <label className="check"><input type="radio" name="tax-mode" checked={mode === 'remove'} onChange={() => setMode('remove')} /> {s('tax.mode.remove', { tax: taxName })}</label>
        </fieldset>
        <div className="controls">
          <label className="field"><span>{s('forex.currency')}</span><select value={currency} onChange={event=>setCurrency(event.target.value)}><option value="">{s('loan.currencyDefault')}</option>{ACCOUNT_CURRENCIES.map(code=><option key={code}>{code}</option>)}</select></label>
          <Field label={s('merchant.quantity')} value={quantity} onChange={setQuantity}/>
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
            <div><dt>{s('tax.priceWithout', { tax: taxName })}</dt><dd data-testid="r-net">{money(res.net)}</dd></div>
            <div><dt>{s('tax.taxAmount', { tax: taxName })}</dt><dd data-testid="r-tax">{money(res.tax)}</dd></div>
            {halves && splitLabels && <><div><dt>{splitLabels[0]}</dt><dd data-testid="r-half1">{money(halves.half1)}</dd></div><div><dt>{splitLabels[1]}</dt><dd data-testid="r-half2">{money(halves.half2)}</dd></div></>}
            <div><dt>{s('tax.priceWith', { tax: taxName })}</dt><dd data-testid="r-gross"><strong>{money(res.gross)}</strong></dd></div>
          </dl>
        ) : <p className="muted">{s('tax.enterAmount')}</p>}
      </Card>
    </div>
  );
}
// Standard VAT rates, checked December 2026 (gov.uk, revenue.ie and the EU's Your Europe page).
const VAT: Partial<Record<Region, number>> = { gb: 20, de: 19, fr: 20, es: 21, it: 22, nl: 21, ie: 23 };
const VAT_REGIONS: Region[] = ['gb', 'de', 'fr', 'es', 'it', 'nl', 'ie', 'eu', 'other'];

export function VatCalculator() {
  const { s } = useScreen();
  return (
    <Regional regions={VAT_REGIONS} note={s('common.region.rates')}>
      {(r) => <TaxCalculator kind="vat" presets={[...new Set([5, 10, 20, 23, VAT[r] ?? 20])].sort((a, b) => a - b)} defaultRate={String(VAT[r] ?? 20)} />}
    </Regional>
  );
}
export const SalesTaxCalculator = () => (
  <Regional regions={['us', 'ca', 'other']}>{() => <TaxCalculator kind="salesTax" presets={[4, 6, 7, 8.25, 10]} defaultRate="7" />}</Regional>
);
export const GstCalculator = () => (
  <Regional regions={['ca', 'other']}>
    {(r) => r === 'ca'
      ? <TaxCalculator kind="gst" presets={[5]} defaultRate="5" />
      : <TaxCalculator kind="gst" presets={[5, 10, 15, 18]} splitLabels={['CGST', 'SGST']} defaultRate="18" />}
  </Regional>
);

export function ShippingCostCalculator() {
  const { s, locale } = useScreen();
  const [currency,setCurrency] = useState('');
  const [quantity,setQuantity] = useState('1');
  const m = (value:number)=>currency?formatAccountMoney(value,locale,currency):formatMoney(value);
  const [system, setSystem] = useState<'metric' | 'imperial'>('metric');
  const [v, setV] = useState({ length: '', width: '', height: '', weight: '', divisor: '5000', step: '0.5', base: '', perUnit: '', handling: '' });
  const set = (k: keyof typeof v) => (x: string) => setV({ ...v, [k]: x });
  const metric = system === 'metric';
  const switchTo = (sys: 'metric' | 'imperial') => { setSystem(sys); setV({ ...v, divisor: sys === 'metric' ? '5000' : '139', step: sys === 'metric' ? '0.5' : '1' }); };
  const n = (k: keyof typeof v) => num(v[k]);
  const len = n('length'), wid = n('width'), hei = n('height'), wt = n('weight'), div = n('divisor'), st = n('step');
  const rate = n('perUnit');
  let error = '';
  for (const [k, label] of [['length', s('errLabel.length')], ['width', s('errLabel.width')], ['height', s('errLabel.height')], ['weight', s('errLabel.weight')], ['divisor', s('errLabel.divisor')], ['step', s('errLabel.step')], ['base', s('errLabel.base')], ['perUnit', s('errLabel.perUnit')], ['handling', s('errLabel.handling')]] as const) {
    const x = n(k);
    if (v[k].trim() !== '' && (x === null || x < 0)) { error ||= s('error.zeroOrMore', { label }); }
  }
  const qty = num(quantity);
  if (qty===null || !Number.isInteger(qty) || qty<1 || qty>1e6) error ||= s('merchant.quantityError');
  const ready = !error && len !== null && wid !== null && hei !== null && wt !== null && rate !== null;
  if (ready && !(div !== null && div > 0)) error = s('error.divisor');
  const r = ready && !error ? shippingCost({ length: len, width: wid, height: hei, weight: wt, divisor: div ?? 0, step: st ?? 0, base: n('base') ?? 0, perUnit: rate, handling: n('handling') ?? 0 }) : null;
  const u = metric ? s('unit.kg') : s('unit.lb'), d = metric ? s('unit.cm') : s('unit.in');
  return (
    <div className="calc-grid">
      <div>
        <Card title={s('card.parcel')}>
          <fieldset className="checks"><legend>{s('units')}</legend>
            <label className="check"><input type="radio" name="ship-system" checked={metric} onChange={() => switchTo('metric')} /> {s('units.metric')}</label>
            <label className="check"><input type="radio" name="ship-system" checked={!metric} onChange={() => switchTo('imperial')} /> {s('units.imperial')}</label>
          </fieldset>
          <div className="controls">
            <Field label={s('field.length', { unit: d })} value={v.length} onChange={set('length')} />
            <Field label={s('field.width', { unit: d })} value={v.width} onChange={set('width')} />
            <Field label={s('field.height', { unit: d })} value={v.height} onChange={set('height')} />
            <Field label={s('field.weight', { unit: u })} value={v.weight} onChange={set('weight')} />
          </div>
        </Card>
        <Card title={s('card.rates')}>
          <div className="controls">
            <label className="field"><span>{s('forex.currency')}</span><select value={currency} onChange={event=>setCurrency(event.target.value)}><option value="">{s('loan.currencyDefault')}</option>{ACCOUNT_CURRENCIES.map(code=><option key={code}>{code}</option>)}</select></label>
            <Field label={s('merchant.quantity')} value={quantity} onChange={setQuantity}/>
            <Field label={s('field.divisor')} hint={metric ? s('field.divisor.hintMetric') : s('field.divisor.hintImperial')} value={v.divisor} onChange={set('divisor')} />
            <Field label={s('field.step', { unit: u })} hint={s('field.step.hint')} value={v.step} onChange={set('step')} />
            <Field label={s('field.base')} value={v.base} onChange={set('base')} />
            <Field label={s('field.perUnit', { unit: u })} value={v.perUnit} onChange={set('perUnit')} />
            <Field label={s('field.handling')} value={v.handling} onChange={set('handling')} />
          </div>
          <p className="muted"><small>{s('note')}</small></p>
        </Card>
      </div>
      <Card title={s('results')}>
        {error && <p className="error" role="status">{error}</p>}
        {r ? (
          <dl className="result-list" role="status" aria-live="polite">
            <div><dt>{s('row.dim')}</dt><dd data-testid="r-dim">{s('weightValue', { value: r.dimWeight, unit: u })}</dd></div>
            <div><dt>{s('row.chargeable')}</dt><dd data-testid="r-chargeable">{r.usesDimensional ? s('chargeable.volumetric', { value: r.chargeable, unit: u }) : s('chargeable.actual', { value: r.chargeable, unit: u })}</dd></div>
            <div><dt>{s('row.billable')}</dt><dd data-testid="r-billable">{s('weightValue', { value: r.billable, unit: u })}</dd></div>
            <div><dt>{s('row.charge')}</dt><dd data-testid="r-charge"><strong>{m(r.charge)}</strong></dd></div>
            <div><dt>{s('merchant.shipmentTotal')}</dt><dd data-testid="r-shipmentTotal">{m(r.charge*(qty??1))}</dd></div>
          </dl>
        ) : !error && <p className="muted">{s('empty')}</p>}
      </Card>
    </div>
  );
}
