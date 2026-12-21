import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

export type NumberFormat = 'n' | 'page-n' | 'n-of-total' | 'page-n-of-total';
export type NumberPosition = 'bottom-center' | 'bottom-right' | 'bottom-left' | 'top-center' | 'top-right' | 'top-left';

export const FORMATS: { v: NumberFormat; label: string }[] = [
  { v: 'n', label: '1, 2, 3' },
  { v: 'page-n', label: 'Page 1, Page 2' },
  { v: 'n-of-total', label: '1 of 10, 2 of 10' },
  { v: 'page-n-of-total', label: 'Page 1 of 10' },
];

export const POSITIONS: { v: NumberPosition; label: string }[] = [
  { v: 'bottom-center', label: 'Bottom centre' },
  { v: 'bottom-right', label: 'Bottom right' },
  { v: 'bottom-left', label: 'Bottom left' },
  { v: 'top-center', label: 'Top centre' },
  { v: 'top-right', label: 'Top right' },
  { v: 'top-left', label: 'Top left' },
];

/** The text printed on a page. `n` is the number shown, `total` the number of the last page. */
export function pageLabel(format: NumberFormat, n: number, total: number): string {
  switch (format) {
    case 'n': return String(n);
    case 'page-n': return `Page ${n}`;
    case 'n-of-total': return `${n} of ${total}`;
    case 'page-n-of-total': return `Page ${n} of ${total}`;
  }
}

/** Lower-left corner for the text. PDF coordinates start at the bottom left of the page. */
export function numberOrigin(position: NumberPosition, pageW: number, pageH: number, textW: number, size: number, margin: number): { x: number; y: number } {
  const [v, h] = position.split('-') as ['top' | 'bottom', 'left' | 'center' | 'right'];
  const x = h === 'left' ? margin : h === 'right' ? pageW - margin - textW : (pageW - textW) / 2;
  const y = v === 'bottom' ? margin : pageH - margin - size;
  return { x, y };
}

export type NumberOptions = { format: NumberFormat; position: NumberPosition; size: number; margin: number; start: number; firstPage: number };

/** Numbers every page from `firstPage` (1-based) on. The first numbered page shows `start`. */
export async function addPageNumbers(src: PDFDocument, o: NumberOptions): Promise<Uint8Array> {
  const font = await src.embedFont(StandardFonts.Helvetica);
  const pages = src.getPages();
  const numbered = pages.length - o.firstPage + 1;
  const last = o.start + numbered - 1;
  pages.forEach((page, i) => {
    if (i + 1 < o.firstPage) return;
    const n = o.start + (i + 1 - o.firstPage);
    const text = pageLabel(o.format, n, last);
    const { width, height } = page.getSize();
    const textW = font.widthOfTextAtSize(text, o.size);
    const { x, y } = numberOrigin(o.position, width, height, textW, o.size, o.margin);
    page.drawText(text, { x, y, size: o.size, font, color: rgb(0.1, 0.1, 0.1) });
  });
  src.setProducer('ToolLoom');
  src.setCreator('ToolLoom');
  return src.save();
}
