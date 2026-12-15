import { formatMoney } from '../finance/money';
import { invoiceTotals, wrapText, type InvoiceItem } from './invoice';

export type InvoiceData = {
  from: string; to: string; number: string; issued: string; due: string; currency: string;
  items: InvoiceItem[]; discountPct: number; taxPct: number; taxLabel: string; notes: string; paper: 'a4' | 'letter';
};

const SIZES = { a4: [595.28, 841.89], letter: [612, 792] } as const;

/** Builds the invoice as a PDF on your device. Only characters the standard PDF font can draw are supported (checked before this runs). */
export async function buildInvoicePdf(d: InvoiceData): Promise<Uint8Array> {
  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');
  const doc = await PDFDocument.create();
  doc.setTitle(`Invoice ${d.number}`);
  doc.setCreator('ToolLoom');
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const [W, H] = SIZES[d.paper];
  const M = 50, bottom = 60;
  const ink = rgb(0.1, 0.1, 0.1), grey = rgb(0.4, 0.4, 0.4), accent = rgb(0.05, 0.45, 0.42), line = rgb(0.8, 0.8, 0.8);
  let page = doc.addPage([W, H]);
  let y = H - M;
  const width = (s: string, size: number, f = font) => f.widthOfTextAtSize(s, size);
  const text = (s: string, x: number, yy: number, size = 10, f = font, color = ink) => { if (s) page.drawText(s, { x, y: yy, size, font: f, color }); };
  const right = (s: string, xr: number, yy: number, size = 10, f = font, color = ink) => text(s, xr - width(s, size, f), yy, size, f, color);
  const newPage = () => { page = doc.addPage([W, H]); y = H - M; };
  const money = (n: number) => formatMoney(n);

  text('INVOICE', M, y - 22, 26, bold, accent);
  const meta: [string, string][] = [['Invoice no.', d.number], ['Issue date', d.issued], ['Due date', d.due]].filter(([, v]) => v.trim() !== '') as [string, string][];
  let my = y - 8;
  for (const [k, v] of meta) { text(k, W - M - 170, my, 9, bold, grey); right(v, W - M, my, 10); my -= 15; }
  y = Math.min(y - 40, my) - 14;

  const colW = (W - 2 * M - 30) / 2;
  const block = (title: string, body: string, x: number): number => {
    let yy = y;
    text(title, x, yy, 9, bold, grey); yy -= 14;
    for (const l of wrapText(body, colW, (s) => width(s, 10))) { text(l, x, yy, 10); yy -= 13; }
    return yy;
  };
  const yFrom = block('FROM', d.from, M);
  const yTo = block('BILL TO', d.to, M + colW + 30);
  y = Math.min(yFrom, yTo) - 18;

  const xQty = W - M - 190, xUnit = W - M - 95, xAmt = W - M;
  const descW = xQty - 40 - M;
  const header = () => {
    text('Description', M, y, 9, bold, grey);
    right('Qty', xQty, y, 9, bold, grey);
    right(`Unit price${d.currency ? ` (${d.currency})` : ''}`, xUnit, y, 9, bold, grey);
    right('Amount', xAmt, y, 9, bold, grey);
    y -= 6;
    page.drawLine({ start: { x: M, y }, end: { x: W - M, y }, thickness: 1, color: line });
    y -= 14;
  };
  header();
  const t = invoiceTotals(d.items, d.discountPct, d.taxPct);
  d.items.forEach((it, k) => {
    const ls = wrapText(it.description || '-', descW, (s) => width(s, 10));
    if (y - ls.length * 13 < bottom + 20) { newPage(); header(); }
    ls.forEach((l, idx) => { text(l, M, y - idx * 13, 10); });
    right(String(it.qty), xQty, y, 10);
    right(money(it.unit), xUnit, y, 10);
    right(money(t.lines[k]), xAmt, y, 10);
    y -= ls.length * 13 + 5;
  });
  page.drawLine({ start: { x: M, y: y + 2 }, end: { x: W - M, y: y + 2 }, thickness: 0.5, color: line });
  y -= 14;

  const rows: [string, string, boolean][] = [['Subtotal', money(t.subtotal), false]];
  if (d.discountPct > 0) rows.push([`Discount (${d.discountPct}%)`, `-${money(t.discount)}`, false]);
  if (d.taxPct > 0) rows.push([`${d.taxLabel || 'Tax'} (${d.taxPct}%)`, money(t.tax), false]);
  rows.push([`Total${d.currency ? ` ${d.currency}` : ''}`, money(t.total), true]);
  if (y - rows.length * 18 < bottom) newPage();
  for (const [k, v, strong] of rows) {
    right(k, xUnit - 10, y, strong ? 12 : 10, strong ? bold : font, strong ? ink : grey);
    right(v, xAmt, y, strong ? 12 : 10, strong ? bold : font);
    y -= strong ? 22 : 16;
  }

  if (d.notes.trim()) {
    y -= 12;
    const ls = wrapText(d.notes, W - 2 * M, (s) => width(s, 10));
    if (y - 16 < bottom) newPage();
    text('NOTES', M, y, 9, bold, grey); y -= 14;
    for (const l of ls) {
      if (y < bottom) { newPage(); }
      text(l, M, y, 10); y -= 13;
    }
  }
  return doc.save();
}
