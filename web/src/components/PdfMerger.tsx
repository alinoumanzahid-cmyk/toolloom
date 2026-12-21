'use client';

import { useState } from 'react';
import type { PDFDocument } from 'pdf-lib';
import { download } from '@/lib/image/codec';
import { formatBytes } from '@/lib/image/format';
import { MAX_PDF_FILES, checkPdfFile, loadPdf, mergePdfs, readFileBytes } from '@/lib/pdf/edit';
import { mergePlan } from '@/lib/pdf/ranges';
import { useScreen } from '@/i18n/Screen';
import { PdfDropzone } from './pdf/PdfDropzone';

type Entry = { id: number; file: File; doc: PDFDocument; pages: number };
let counter = 0;

export function PdfMerger() {
  const { s, p } = useScreen();
  const [items, setItems] = useState<Entry[]>([]);
  const [messages, setMessages] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState('');

  const addFiles = async (files: File[]) => {
    const msgs: string[] = [];
    const added: Entry[] = [];
    setLoading(true);
    for (const file of files) {
      const problem = checkPdfFile(file);
      if (problem) { msgs.push(problem); continue; }
      if (items.length + added.length >= MAX_PDF_FILES) { msgs.push(s('error.tooMany', { max: MAX_PDF_FILES, name: file.name })); continue; }
      try {
        const doc = await loadPdf(await readFileBytes(file), file.name);
        added.push({ id: ++counter, file, doc, pages: doc.getPageCount() });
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

  const plan = mergePlan(items.map((i) => i.pages));

  const totals = { files: items.length, pages: plan.total };
  const totalText = items.length === 1
    ? (plan.total === 1 ? s('total.oneFileOnePage', totals) : s('total.oneFileManyPages', totals))
    : (plan.total === 1 ? s('total.manyFilesOnePage', totals) : s('total.manyFilesManyPages', totals));

  const merge = async () => {
    setBusy(true);
    setResult('');
    try {
      const bytes = await mergePdfs(items.map((i) => i.doc));
      const blob = new Blob([bytes as BlobPart], { type: 'application/pdf' });
      download(blob, 'merged.pdf');
      setResult(s('result', { files: items.length, pages: plan.total, size: formatBytes(blob.size) }));
    } catch (e) {
      setMessages([e instanceof Error ? e.message : s('error.mergeFailed')]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="tool-box" aria-label={s('ariaLabel')}>
      <PdfDropzone onFiles={addFiles} loading={loading} multiple />
      {messages.length > 0 && <ul className="error-list" role="alert">{messages.map((m) => <li key={m}>{m}</li>)}</ul>}
      {items.length > 0 && (
        <>
          <ol className="pdf-list" aria-label={s('filesInOrder')}>
            {items.map((it, i) => (
              <li key={it.id} className="pdf-item">
                <span className="pdf-name"><strong>{i + 1}.</strong> {it.file.name} <small className="muted">{p('pageCount', it.pages)} · {formatBytes(it.file.size)}</small></span>
                <span className="pdf-buttons">
                  <button type="button" className="btn btn-quiet" onClick={() => move(i, -1)} disabled={i === 0} aria-label={s('moveUp', { name: it.file.name })}>↑</button>
                  <button type="button" className="btn btn-quiet" onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label={s('moveDown', { name: it.file.name })}>↓</button>
                  <button type="button" className="btn btn-quiet" onClick={() => setItems((p) => p.filter((x) => x.id !== it.id))} aria-label={s('removeNamed', { name: it.file.name })}>{s('common.remove')}</button>
                </span>
              </li>
            ))}
          </ol>
          <p role="status" data-testid="merge-total">{totalText}</p>
          <div className="actions">
            <button type="button" className="btn btn-primary" onClick={merge} disabled={busy || items.length < 2}>{busy ? s('merging') : s('merge')}</button>
            <button type="button" className="btn" onClick={() => { setItems([]); setMessages([]); setResult(''); }}>{s('clearAll')}</button>
          </div>
          {result && <p role="status" data-testid="merge-result">{result}</p>}
        </>
      )}
    </section>
  );
}
