import { EncryptedPDFError, PDFDocument } from 'pdf-lib';

export const MAX_PDF_BYTES = 50 * 1024 * 1024;
export const MAX_PDF_FILES = 20;

export function checkPdfFile(file: { name: string; type: string; size: number }): string | null {
  const looksPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
  if (!looksPdf) return `${file.name}: this is not a PDF file.`;
  if (file.size === 0) return `${file.name}: the file is empty.`;
  if (file.size > MAX_PDF_BYTES) return `${file.name}: larger than 50 MB.`;
  return null;
}

/** Opens a PDF, turning library errors into messages a person can act on. */
export async function loadPdf(bytes: Uint8Array, name: string): Promise<PDFDocument> {
  const head = new TextDecoder('latin1').decode(bytes.subarray(0, 1024));
  if (!head.includes('%PDF-')) throw new Error(`${name}: this does not look like a PDF file.`);
  let doc: PDFDocument;
  let pages: number;
  try {
    doc = await PDFDocument.load(bytes, { updateMetadata: false });
    pages = doc.getPageCount();
  } catch (e) {
    if (e instanceof EncryptedPDFError || (e instanceof Error && /is encrypted/i.test(e.message))) throw new Error(`${name}: this PDF is password protected. Remove the password first.`);
    throw new Error(`${name}: this PDF could not be read. It may be damaged.`);
  }
  // The library is forgiving and can "open" a damaged file as an empty document.
  if (pages === 0) throw new Error(`${name}: this PDF could not be read or has no pages. It may be damaged.`);
  return doc;
}

async function finish(doc: PDFDocument): Promise<Uint8Array> {
  doc.setProducer('ToolLoom');
  doc.setCreator('ToolLoom');
  return doc.save();
}

/** Copies the given pages (1-based, in this order) into a new document. */
export async function copyPagesToNew(src: PDFDocument, pages: number[]): Promise<Uint8Array> {
  const out = await PDFDocument.create();
  const copied = await out.copyPages(src, pages.map((p) => p - 1));
  copied.forEach((p) => out.addPage(p));
  return finish(out);
}

export async function mergePdfs(docs: PDFDocument[]): Promise<Uint8Array> {
  const out = await PDFDocument.create();
  for (const src of docs) {
    const copied = await out.copyPages(src, src.getPageIndices());
    copied.forEach((p) => out.addPage(p));
  }
  return finish(out);
}

export async function readFileBytes(file: File): Promise<Uint8Array> {
  return new Uint8Array(await file.arrayBuffer());
}

export function baseName(name: string): string {
  return name.replace(/\.pdf$/i, '') || 'document';
}
