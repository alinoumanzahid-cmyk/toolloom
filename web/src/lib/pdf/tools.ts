import { PDFDocument, StandardFonts, degrees, rgb } from 'pdf-lib';
import { parseRanges } from './ranges';

export type Turn = 90 | -90 | 180;

/** A page's rotation after turning it. `current` comes from the file and can be any multiple of 90. */
export const rotationAfter = (current: number, turn: Turn): number => ((((current + turn) % 360) + 360) % 360);

/** The pages (1-based) to rotate: all of them when `input` is blank. */
export function pagesToRotate(pageCount: number, input: string): { ok: true; pages: number[] } | { ok: false; error: string } {
  if (input.trim() === '') return { ok: true, pages: Array.from({ length: pageCount }, (_, i) => i + 1) };
  const r = parseRanges(input, pageCount);
  if (!r.ok) return r;
  return { ok: true, pages: [...new Set(r.groups.flat())].sort((a, b) => a - b) };
}

export async function rotatePdf(src: PDFDocument, pages: number[], turn: Turn): Promise<Uint8Array> {
  for (const n of pages) {
    const page = src.getPage(n - 1);
    page.setRotation(degrees(rotationAfter(page.getRotation().angle, turn)));
  }
  src.setProducer('ToolLoom');
  src.setCreator('ToolLoom');
  return src.save();
}

/**
 * Bottom-left start of a line of text so that its middle lands on the page centre when the text is drawn
 * rotated by `angle` degrees anticlockwise around that start point.
 */
export function watermarkOrigin(pageW: number, pageH: number, textW: number, textH: number, angle: number): { x: number; y: number } {
  const t = (angle * Math.PI) / 180;
  const cos = Math.cos(t), sin = Math.sin(t);
  const r2 = (n: number) => Math.floor(n * 100 + 0.5) / 100;
  return { x: r2(pageW / 2 - (textW / 2) * cos + (textH / 2) * sin), y: r2(pageH / 2 - (textW / 2) * sin - (textH / 2) * cos) };
}

export type WatermarkOptions = { text: string; size: number; opacity: number; angle: number; color: [number, number, number] };

/** The standard fonts only cover Western European letters. Returns the first character that cannot be drawn. */
export async function firstUnsupportedChar(text: string): Promise<string | null> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  for (const ch of text) {
    try { font.widthOfTextAtSize(ch, 10); } catch { return ch; }
  }
  return null;
}

export async function watermarkPdf(src: PDFDocument, pages: number[], o: WatermarkOptions): Promise<Uint8Array> {
  const font = await src.embedFont(StandardFonts.HelveticaBold);
  const textW = font.widthOfTextAtSize(o.text, o.size);
  const textH = font.heightAtSize(o.size, { descender: false }) * 0.72; // about the height of capital letters
  for (const n of pages) {
    const page = src.getPage(n - 1);
    const box = page.getMediaBox();
    const rot = ((page.getRotation().angle % 360) + 360) % 360;
    const angle = o.angle + rot; // the viewer turns the page clockwise by `rot`, so draw turned the other way first
    const { x, y } = watermarkOrigin(box.width, box.height, textW, textH, angle);
    page.drawText(o.text, { x: box.x + x, y: box.y + y, size: o.size, font, rotate: degrees(angle), color: rgb(...o.color), opacity: o.opacity });
  }
  src.setProducer('ToolLoom');
  src.setCreator('ToolLoom');
  return src.save();
}

const SIZES: [string, number, number][] = [['A3', 841.89, 1190.55], ['A4', 595.28, 841.89], ['A5', 419.53, 595.28], ['Letter', 612, 792], ['Legal', 612, 1008], ['Tabloid', 792, 1224]];
/** Names common paper sizes (either way up, within 2 points). */
export function pageSizeName(w: number, h: number): string {
  const [a, b] = w <= h ? [w, h] : [h, w];
  const hit = SIZES.find(([, sw, sh]) => Math.abs(sw - a) <= 2 && Math.abs(sh - b) <= 2);
  return hit ? hit[0] : 'Custom';
}

/** The PDF version from the file header, such as "1.7", or null. */
export function pdfVersion(bytes: Uint8Array): string | null {
  const head = new TextDecoder('latin1').decode(bytes.subarray(0, 1024));
  return /%PDF-(\d\.\d)/.exec(head)?.[1] ?? null;
}

const p2 = (n: number) => String(n).padStart(2, '0');
export function formatPdfDate(d: Date | undefined): string {
  if (!d || Number.isNaN(d.getTime())) return 'Not set';
  return `${d.getUTCFullYear()}-${p2(d.getUTCMonth() + 1)}-${p2(d.getUTCDate())} ${p2(d.getUTCHours())}:${p2(d.getUTCMinutes())} UTC`;
}

export type PdfInfo = {
  title: string; author: string; subject: string; keywords: string; creator: string; producer: string;
  created: string; modified: string; pages: number; version: string; pageSize: string;
};
export function readInfo(doc: PDFDocument, bytes: Uint8Array): PdfInfo {
  const first = doc.getPage(0).getSize();
  const none = 'Not set';
  return {
    title: doc.getTitle() || none, author: doc.getAuthor() || none, subject: doc.getSubject() || none, keywords: doc.getKeywords() || none,
    creator: doc.getCreator() || none, producer: doc.getProducer() || none,
    created: formatPdfDate(doc.getCreationDate()), modified: formatPdfDate(doc.getModificationDate()),
    pages: doc.getPageCount(), version: pdfVersion(bytes) ?? 'Unknown',
    pageSize: `${Math.round(first.width)} × ${Math.round(first.height)} pt (${pageSizeName(first.width, first.height)})`,
  };
}
