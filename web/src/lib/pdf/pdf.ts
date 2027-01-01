import { imageMatrix } from './jpeg-original';

export type PageSize = 'fit' | 'a4' | 'letter';
export type Orientation = 'auto' | 'portrait' | 'landscape';

export type PageLayout = { pageWidth: number; pageHeight: number; x: number; y: number; width: number; height: number };

const round2 = (n: number) => Math.floor(n * 100 + 0.5) / 100;
const PAGE: Record<'a4' | 'letter', [number, number]> = { a4: [595, 842], letter: [612, 792] };
/** Pixels to PDF points at 96 pixels per inch. */
const PX_TO_PT = 0.75;

/** Page and image box in PDF points (origin bottom left) for an image of the given pixel size. */
export function layoutPdfPage(imageWidth: number, imageHeight: number, size: PageSize, orientation: Orientation, margin: number): PageLayout {
  if (size === 'fit') {
    const w = imageWidth * PX_TO_PT, h = imageHeight * PX_TO_PT;
    return { pageWidth: round2(w + 2 * margin), pageHeight: round2(h + 2 * margin), x: round2(margin), y: round2(margin), width: round2(w), height: round2(h) };
  }
  let [pw, ph] = PAGE[size];
  const landscape = orientation === 'auto' ? imageWidth > imageHeight : orientation === 'landscape';
  if (landscape) [pw, ph] = [ph, pw];
  const scale = Math.min((pw - 2 * margin) / imageWidth, (ph - 2 * margin) / imageHeight);
  const w = imageWidth * scale, h = imageHeight * scale;
  return { pageWidth: pw, pageHeight: ph, x: round2((pw - w) / 2), y: round2((ph - h) / 2), width: round2(w), height: round2(h) };
}

export type PdfPage = {
  jpeg: Uint8Array;
  /** Size of the stored picture, before any turning. */
  imageWidth: number; imageHeight: number;
  layout: PageLayout;
  /** 1 to 8, as in EXIF. 1 is upright. */
  orientation?: number;
  gray?: boolean;
  /** Colour profile of the picture. */
  icc?: Uint8Array;
};

const num = (n: number) => String(Math.round(n * 100) / 100);
const ascii = (s: string) => Uint8Array.from(s, (c) => c.charCodeAt(0) & 0xff);

/** Builds a PDF with one JPEG image per page. Object numbers: 1 catalog, 2 pages, 3 per page, then colour profiles. */
export function buildPdf(pages: PdfPage[]): Uint8Array {
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [];
  let length = 0;
  const push = (b: Uint8Array | string) => {
    const bytes = typeof b === 'string' ? ascii(b) : b;
    chunks.push(bytes);
    length += bytes.length;
  };
  const begin = (n: number) => { offsets[n] = length; push(`${n} 0 obj\n`); };

  push('%PDF-1.4\n');
  push(Uint8Array.from([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));
  begin(1);
  push('<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
  begin(2);
  push(`<< /Type /Pages /Kids [${pages.map((_, i) => `${3 + 3 * i} 0 R`).join(' ')}] /Count ${pages.length} >>\nendobj\n`);
  const profiles: [number, Uint8Array, number][] = [];
  let spare = 3 + 3 * pages.length;
  pages.forEach((p, i) => {
    const page = 3 + 3 * i, content = page + 1, image = page + 2;
    const l = p.layout;
    begin(page);
    push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${num(l.pageWidth)} ${num(l.pageHeight)}] /Resources << /XObject << /Im0 ${image} 0 R >> >> /Contents ${content} 0 R >>\nendobj\n`);
    const stream = `q ${imageMatrix(p.orientation ?? 1, l.x, l.y, l.width, l.height).map(num).join(' ')} cm /Im0 Do Q`;
    const device = p.gray ? '/DeviceGray' : '/DeviceRGB';
    let colorSpace = device;
    if (p.icc) { profiles.push([spare, p.icc, p.gray ? 1 : 3]); colorSpace = `[/ICCBased ${spare++} 0 R]`; }
    begin(content);
    push(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream\nendobj\n`);
    begin(image);
    push(`<< /Type /XObject /Subtype /Image /Width ${p.imageWidth} /Height ${p.imageHeight} /ColorSpace ${colorSpace} /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.jpeg.length} >>\nstream\n`);
    push(p.jpeg);
    push('\nendstream\nendobj\n');
  });
  for (const [n, icc, channels] of profiles) {
    begin(n);
    push(`<< /N ${channels} /Length ${icc.length} >>\nstream\n`);
    push(icc);
    push('\nendstream\nendobj\n');
  }
  const count = spare - 1;
  const xref = length;
  push(`xref\n0 ${count + 1}\n0000000000 65535 f \n`);
  for (let n = 1; n <= count; n++) push(`${String(offsets[n]).padStart(10, '0')} 00000 n \n`);
  push(`trailer\n<< /Size ${count + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);

  const out = new Uint8Array(length);
  let at = 0;
  for (const c of chunks) { out.set(c, at); at += c.length; }
  return out;
}
