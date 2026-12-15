import { round2 } from '../finance/money';

export type InvoiceItem = { description: string; qty: number; unit: number };
export type InvoiceTotals = { lines: number[]; subtotal: number; discount: number; taxable: number; tax: number; total: number };

export function invoiceTotals(items: InvoiceItem[], discountPct: number, taxPct: number): InvoiceTotals {
  const lines = items.map((i) => round2(i.qty * i.unit));
  const subtotal = round2(lines.reduce((a, b) => a + b, 0));
  const discount = round2((subtotal * discountPct) / 100);
  const taxable = round2(subtotal - discount);
  const tax = round2((taxable * taxPct) / 100);
  return { lines, subtotal, discount, taxable, tax, total: round2(taxable + tax) };
}

/** Breaks text into lines no wider than `max`, using the width function. Words longer than a line are split. */
export function wrapText(text: string, max: number, width: (s: string) => number): string[] {
  const out: string[] = [];
  for (const para of text.replace(/\r\n?/g, '\n').split('\n')) {
    let line = '';
    for (const word of para.split(/\s+/).filter(Boolean)) {
      let w = word;
      while (width(w) > max && w.length > 1) {
        let k = w.length - 1;
        while (k > 1 && width(w.slice(0, k)) > max) k--;
        if (line) { out.push(line); line = ''; }
        out.push(w.slice(0, k));
        w = w.slice(k);
      }
      const t = line ? `${line} ${w}` : w;
      if (width(t) <= max) line = t; else { out.push(line); line = w; }
    }
    out.push(line);
  }
  return out;
}
