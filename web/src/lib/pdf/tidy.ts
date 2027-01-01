import { PDFArray, PDFDict, PDFName, PDFRawStream, PDFRef, PDFStream, type PDFContext, type PDFDocument, type PDFObject } from 'pdf-lib';

/** Lossless clean-up, so PDFs without photos can shrink too. Nothing visible changes. */
const name = (s: string) => PDFName.of(s);

async function pipe(bytes: Uint8Array, stream: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  const out = new Blob([bytes as BlobPart]).stream().pipeThrough(stream as ReadableWritablePair<Uint8Array, Uint8Array>);
  return new Uint8Array(await new Response(out).arrayBuffer());
}
export const deflate = (b: Uint8Array) => pipe(b, new CompressionStream('deflate'));
export async function inflate(b: Uint8Array): Promise<Uint8Array | null> {
  try { return await pipe(b, new DecompressionStream('deflate')); } catch { return null; }
}

/** Compresses streams that were saved without any compression. */
async function deflatePlainStreams(context: PDFContext) {
  for (const [ref, obj] of context.enumerateIndirectObjects()) {
    if (!(obj instanceof PDFRawStream) || obj.dict.has(name('Filter')) || obj.dict.get(name('Type')) === name('Metadata')) continue;
    const plain = obj.getContents();
    if (plain.length < 200) continue;
    const packed = await deflate(plain);
    if (packed.length >= plain.length) continue;
    const dict = obj.dict.clone(context);
    dict.set(name('Filter'), name('FlateDecode'));
    context.assign(ref, PDFRawStream.of(dict, packed));
  }
}

const isFontFile = (d: PDFDict) => d.has(name('Length1')) || ['Type1C', 'CIDFontType0C', 'OpenType'].some((t) => d.get(name('Subtype')) === name(t));

/** Rewrites references inside one object. */
function repoint(obj: PDFObject, map: Map<PDFRef, PDFRef>) {
  if (obj instanceof PDFStream) repoint(obj.dict, map);
  else if (obj instanceof PDFDict) {
    for (const [k, v] of obj.entries()) {
      if (v instanceof PDFRef) { const to = map.get(v); if (to) obj.set(k, to); } else repoint(v, map);
    }
  } else if (obj instanceof PDFArray) {
    for (let i = 0; i < obj.size(); i++) {
      const v = obj.get(i);
      if (v instanceof PDFRef) { const to = map.get(v); if (to) obj.set(i, to); } else repoint(v, map);
    }
  }
}

const sameBytes = (a: Uint8Array, b: Uint8Array) => a.length === b.length && a.every((x, i) => x === b[i]);

/** Keeps one copy of identical pictures and embedded fonts, which merged PDFs often repeat. */
function shareDuplicates(context: PDFContext) {
  // Twice: once pictures' transparency masks are shared, the pictures themselves can match.
  for (let pass = 0; pass < 2; pass++) {
    const seen = new Map<string, [PDFRef, Uint8Array][]>();
    const map = new Map<PDFRef, PDFRef>();
    for (const [ref, obj] of context.enumerateIndirectObjects()) {
      if (!(obj instanceof PDFRawStream) || (obj.dict.get(name('Subtype')) !== name('Image') && !isFontFile(obj.dict))) continue;
      const bytes = obj.getContents();
      const key = `${bytes.length}|` + obj.dict.entries().filter(([k]) => k !== name('Length')).map(([k, v]) => `${k} ${v}`).sort().join('|');
      const group = seen.get(key) ?? [];
      const match = group.find(([, other]) => sameBytes(other, bytes));
      if (match) map.set(ref, match[0]);
      else seen.set(key, [...group, [ref, bytes]]);
    }
    if (!map.size) return;
    for (const [, obj] of context.enumerateIndirectObjects()) repoint(obj, map);
    for (const ref of map.keys()) context.delete(ref);
  }
}

/** Drops objects nothing points to, such as old versions left behind by editing. */
function dropUnused(context: PDFContext) {
  const { Root, Info, Encrypt, ID } = context.trailerInfo;
  const queue: PDFObject[] = [Root, Info, Encrypt, ID].filter((o): o is PDFObject => !!o);
  const used = new Set<PDFRef>();
  while (queue.length) {
    const o = queue.pop()!;
    if (o instanceof PDFRef) {
      if (used.has(o)) continue;
      used.add(o);
      const target = context.lookup(o);
      if (target) queue.push(target);
    } else if (o instanceof PDFStream) queue.push(o.dict);
    else if (o instanceof PDFDict) queue.push(...o.values());
    else if (o instanceof PDFArray) queue.push(...o.asArray());
  }
  for (const [ref] of context.enumerateIndirectObjects()) if (!used.has(ref)) context.delete(ref);
}

export async function tidyPdf(doc: PDFDocument): Promise<void> {
  dropUnused(doc.context);
  shareDuplicates(doc.context);
  await deflatePlainStreams(doc.context);
}
