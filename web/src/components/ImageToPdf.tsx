'use client';

import { useEffect, useRef, useState } from 'react';
import { decodeImage, download, encodeImage, type Decoded } from '@/lib/image/codec';
import { formatBytes } from '@/lib/image/format';
import { checkFile } from '@/lib/image/validate';
import { buildPdf, layoutPdfPage, type Orientation, type PageSize, type PdfPage } from '@/lib/pdf/pdf';
import { originalJpeg, swapsSides, turnRight } from '@/lib/pdf/jpeg-original';
import { useScreen } from '@/i18n/Screen';
import { Dropzone } from './image/Dropzone';

type Entry = { id: number; file: File; url: string; d: Decoded; turns: number };
const MAX_ITEMS = 50;
const MAX_SIDE = 4000;
let counter = 0;

export function ImageToPdf({ jpgOnly }: { jpgOnly?: boolean } = {}) {
  const { s, p } = useScreen();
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
      if (jpgOnly && file.type !== 'image/jpeg') { msgs.push(s('common.batch.wrongType', { name: file.name, label: 'JPG' })); continue; }
      if (items.length + added.length >= MAX_ITEMS) { msgs.push(s('common.batch.tooMany', { max: MAX_ITEMS, name: file.name })); continue; }
      try {
        const d = await decodeImage(file);
        added.push({ id: ++counter, file, url: URL.createObjectURL(file), d, turns: 0 });
      } catch (e) {
        msgs.push(e instanceof Error ? e.message : s('error.unreadable', { name: file.name }));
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
  const rotate = (id: number) => { setItems((p) => p.map((x) => (x.id === id ? { ...x, turns: (x.turns + 1) % 4 } : x))); setResult(''); };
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
        // JPG to PDF keeps the photo's own picture data. Anything else is saved as a new JPEG.
        const original = jpgOnly ? originalJpeg(new Uint8Array(await it.file.arrayBuffer())) : null;
        let picture: Omit<PdfPage, 'layout'>;
        let turn = original?.orientation ?? 1;
        if (original) {
          picture = { jpeg: original.jpeg, imageWidth: original.width, imageHeight: original.height, gray: original.components === 1, icc: original.icc };
        } else {
          const scale = Math.min(1, MAX_SIDE / Math.max(it.d.width, it.d.height));
          const w = Math.max(1, Math.round(it.d.width * scale)), h = Math.max(1, Math.round(it.d.height * scale));
          const enc = await encodeImage(it.d.bitmap, w, h, 'image/jpeg', 0.92);
          picture = { jpeg: new Uint8Array(await enc.blob.arrayBuffer()), imageWidth: w, imageHeight: h };
        }
        for (let t = 0; t < it.turns; t++) turn = turnRight(turn);
        const [shownWidth, shownHeight] = swapsSides(turn) ? [picture.imageHeight, picture.imageWidth] : [picture.imageWidth, picture.imageHeight];
        pages.push({ ...picture, orientation: turn, layout: layoutPdfPage(shownWidth, shownHeight, size, orientation, margin) });
      }
      const bytes = buildPdf(pages);
      const blob = new Blob([bytes as BlobPart], { type: 'application/pdf' });
      download(blob, 'images.pdf');
      setResult(s('result', { n: pages.length, size: formatBytes(blob.size) }));
    } catch (e) {
      setMessages([e instanceof Error ? e.message : s('error.createFailed')]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="tool-box" aria-label={s('label')}>
      <Dropzone onFiles={addFiles} loading={loading} text={jpgOnly ? { title: s('jpg.dropTitle'), hint: s('jpg.dropHint'), button: s('jpg.dropButton'), accept: '.jpg,.jpeg,image/jpeg', label: s('jpg.dropButton') } : undefined} />
      {messages.length > 0 && <ul className="error-list" role="alert">{messages.map((m) => <li key={m}>{m}</li>)}</ul>}
      {items.length > 0 && (
        <>
          <ol className="pdf-list" aria-label={s('pagesInOrder')}>
            {items.map((it, i) => (
              <li key={it.id} className="pdf-item">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={it.url} alt="" width={56} height={56} style={{ transform: `rotate(${it.turns * 90}deg)` }} />
                <span className="pdf-name"><strong>{i + 1}.</strong> {it.file.name} <small className="muted">{it.turns % 2 ? `${it.d.height} × ${it.d.width}` : `${it.d.width} × ${it.d.height}`}</small></span>
                <span className="pdf-buttons">
                  <button type="button" className="btn btn-quiet" onClick={() => move(i, -1)} disabled={i === 0} aria-label={s('moveUp', { name: it.file.name })}>↑</button>
                  <button type="button" className="btn btn-quiet" onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label={s('moveDown', { name: it.file.name })}>↓</button>
                  <button type="button" className="btn btn-quiet" onClick={() => rotate(it.id)} aria-label={s('rotate', { name: it.file.name })}>↻</button>
                  <button type="button" className="btn btn-quiet" onClick={() => remove(it.id)} aria-label={s('common.images.removeNamed', { name: it.file.name })}>{s('common.remove')}</button>
                </span>
              </li>
            ))}
          </ol>
          <div className="controls">
            <label className="field">
              <span>{s('pageSize')}</span>
              <select value={size} onChange={(e) => setSize(e.target.value as PageSize)}>
                <option value="a4">{s('size.a4')}</option>
                <option value="letter">{s('size.letter')}</option>
                <option value="fit">{s('size.fit')}</option>
              </select>
            </label>
            <label className="field">
              <span>{s('orientation')}</span>
              <select value={orientation} onChange={(e) => setOrientation(e.target.value as Orientation)} disabled={size === 'fit'}>
                <option value="auto">{s('orientation.auto')}</option>
                <option value="portrait">{s('orientation.portrait')}</option>
                <option value="landscape">{s('orientation.landscape')}</option>
              </select>
            </label>
            <label className="field">
              <span>{s('margin')}</span>
              <select value={margin} onChange={(e) => setMargin(Number(e.target.value))}>
                <option value={0}>{s('margin.none')}</option>
                <option value={18}>{s('margin.small')}</option>
                <option value={36}>{s('margin.large')}</option>
              </select>
            </label>
          </div>
          <div className="actions">
            <button type="button" className="btn btn-primary" onClick={create} disabled={busy}>{busy ? s('creating') : p('create', items.length)}</button>
            <button type="button" className="btn" onClick={clear}>{s('clearAll')}</button>
          </div>
          {result && <p role="status" data-testid="pdf-result">{result}</p>}
        </>
      )}
    </section>
  );
}
