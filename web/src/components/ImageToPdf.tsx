'use client';

import { useEffect, useRef, useState } from 'react';
import { decodeImage, download, encodeImage, type Decoded } from '@/lib/image/codec';
import { formatBytes } from '@/lib/image/format';
import { checkFile } from '@/lib/image/validate';
import { buildPdf, layoutPdfPage, type Orientation, type PageSize, type PdfPage } from '@/lib/pdf/pdf';
import { Dropzone } from './image/Dropzone';

type Entry = { id: number; file: File; url: string; d: Decoded };
const MAX_ITEMS = 50;
const MAX_SIDE = 4000;
let counter = 0;

export function ImageToPdf({ jpgOnly }: { jpgOnly?: boolean } = {}) {
  const [items, setItems] = useState<Entry[]>([]);
  const [messages, setMessages] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [size, setSize] = useState<PageSize>('a4');
  const [orientation, setOrientation] = useState<Orientation>('auto');
  const [margin, setMargin] = useState(18);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState('');
  const itemsRef = useRef<Entry[]>([]);

  useEffect(() => { itemsRef.current = items; });
  useEffect(() => () => itemsRef.current.forEach((i) => { URL.revokeObjectURL(i.url); i.d.bitmap.close(); }), []);

  const addFiles = async (files: File[]) => {
    const msgs: string[] = [];
    const added: Entry[] = [];
    setLoading(true);
    for (const file of files) {
      const check = checkFile(file);
      if (!check.ok) { msgs.push(check.reason); continue; }
      if (jpgOnly && file.type !== 'image/jpeg') { msgs.push(`${file.name}: this tool takes JPG files.`); continue; }
      if (items.length + added.length >= MAX_ITEMS) { msgs.push(`Only ${MAX_ITEMS} images at a time. Skipped ${file.name}.`); continue; }
      try {
        const d = await decodeImage(file);
        added.push({ id: ++counter, file, url: URL.createObjectURL(file), d });
      } catch (e) {
        msgs.push(e instanceof Error ? e.message : `${file.name} could not be read.`);
      }
    }
    setItems((p) => [...p, ...added]);
    setMessages(msgs);
    setResult('');
    setLoading(false);
  };

  const move = (i: number, by: number) => setItems((p) => {
    const j = i + by;
    if (j < 0 || j >= p.length) return p;
    const next = [...p];
    [next[i], next[j]] = [next[j], next[i]];
    return next;
  });
  const remove = (id: number) => setItems((p) => {
    const it = p.find((x) => x.id === id);
    if (it) { URL.revokeObjectURL(it.url); it.d.bitmap.close(); }
    return p.filter((x) => x.id !== id);
  });
  const clear = () => { items.forEach((i) => { URL.revokeObjectURL(i.url); i.d.bitmap.close(); }); setItems([]); setMessages([]); setResult(''); };

  const create = async () => {
    setBusy(true);
    setResult('');
    try {
      const pages: PdfPage[] = [];
      for (const it of items) {
        const scale = Math.min(1, MAX_SIDE / Math.max(it.d.width, it.d.height));
        const w = Math.max(1, Math.round(it.d.width * scale)), h = Math.max(1, Math.round(it.d.height * scale));
        const enc = await encodeImage(it.d.bitmap, w, h, 'image/jpeg', 0.92);
        const jpeg = new Uint8Array(await enc.blob.arrayBuffer());
        pages.push({ jpeg, imageWidth: w, imageHeight: h, layout: layoutPdfPage(it.d.width, it.d.height, size, orientation, margin) });
      }
      const bytes = buildPdf(pages);
      const blob = new Blob([bytes as BlobPart], { type: 'application/pdf' });
      download(blob, 'images.pdf');
      setResult(`Created a ${pages.length} page PDF (${formatBytes(blob.size)}).`);
    } catch (e) {
      setMessages([e instanceof Error ? e.message : 'The PDF could not be created.']);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="tool-box" aria-label="Image to PDF">
      <Dropzone onFiles={addFiles} loading={loading} text={jpgOnly ? { title: 'Drag and drop JPG photos here', hint: 'JPG or JPEG, up to 50 MB each', button: 'Choose JPG photos', accept: '.jpg,.jpeg,image/jpeg', label: 'Choose JPG photos' } : undefined} />
      {messages.length > 0 && <ul className="error-list" role="alert">{messages.map((m) => <li key={m}>{m}</li>)}</ul>}
      {items.length > 0 && (
        <>
          <ol className="pdf-list" aria-label="Pages in order">
            {items.map((it, i) => (
              <li key={it.id} className="pdf-item">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={it.url} alt="" width={56} height={56} />
                <span className="pdf-name"><strong>{i + 1}.</strong> {it.file.name} <small className="muted">{it.d.width} × {it.d.height}</small></span>
                <span className="pdf-buttons">
                  <button type="button" className="btn btn-quiet" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move ${it.file.name} up`}>↑</button>
                  <button type="button" className="btn btn-quiet" onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label={`Move ${it.file.name} down`}>↓</button>
                  <button type="button" className="btn btn-quiet" onClick={() => remove(it.id)} aria-label={`Remove ${it.file.name}`}>Remove</button>
                </span>
              </li>
            ))}
          </ol>
          <div className="controls">
            <label className="field">
              <span>Page size</span>
              <select value={size} onChange={(e) => setSize(e.target.value as PageSize)}>
                <option value="a4">A4</option>
                <option value="letter">US Letter</option>
                <option value="fit">Fit to image</option>
              </select>
            </label>
            <label className="field">
              <span>Orientation</span>
              <select value={orientation} onChange={(e) => setOrientation(e.target.value as Orientation)} disabled={size === 'fit'}>
                <option value="auto">Automatic</option>
                <option value="portrait">Portrait</option>
                <option value="landscape">Landscape</option>
              </select>
            </label>
            <label className="field">
              <span>Margin</span>
              <select value={margin} onChange={(e) => setMargin(Number(e.target.value))}>
                <option value={0}>None</option>
                <option value={18}>Small</option>
                <option value={36}>Large</option>
              </select>
            </label>
          </div>
          <div className="actions">
            <button type="button" className="btn btn-primary" onClick={create} disabled={busy}>{busy ? 'Creating…' : `Create PDF (${items.length} ${items.length === 1 ? 'page' : 'pages'})`}</button>
            <button type="button" className="btn" onClick={clear}>Clear all</button>
          </div>
          {result && <p role="status" data-testid="pdf-result">{result}</p>}
        </>
      )}
    </section>
  );
}
