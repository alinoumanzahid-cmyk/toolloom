import { PDFDocument } from 'pdf-lib';

/** Where a click on the preview lands on the real page. The signature is centred on the click. Preview y runs downwards, PDF y runs upwards. */
export function signaturePlacement(clickX: number, clickY: number, previewW: number, previewH: number, pageW: number, pageH: number, sigW: number, sigH: number): { x: number; y: number } {
  const px = (clickX / previewW) * pageW;
  const py = pageH - (clickY / previewH) * pageH;
  let x = px - sigW / 2;
  let y = py - sigH / 2;
  x = Math.max(0, Math.min(pageW - sigW, x));
  y = Math.max(0, Math.min(pageH - sigH, y));
  return { x, y };
}

/** Width of the signature on the page in points, from a size slider of 10 to 60 (percent of the page width). */
export function signatureSize(pageW: number, imgW: number, imgH: number, percent: number): { w: number; h: number } {
  const w = (pageW * percent) / 100;
  return { w, h: (w * imgH) / imgW };
}

export async function addSignature(src: PDFDocument, pageIndex: number, png: Uint8Array, x: number, y: number, w: number, h: number): Promise<Uint8Array> {
  const img = await src.embedPng(png);
  src.getPage(pageIndex).drawImage(img, { x, y, width: w, height: h });
  src.setProducer('ToolLoom');
  src.setCreator('ToolLoom');
  return src.save();
}
