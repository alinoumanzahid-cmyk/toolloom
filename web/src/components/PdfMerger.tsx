'use client';

import { useState } from 'react';
import type { PDFDocument } from 'pdf-lib';
import { download } from '@/lib/image/codec';
import { formatBytes } from '@/lib/image/format';
import { MAX_PDF_FILES, checkPdfFile, loadPdf, mergePdfs, readFileBytes } from '@/lib/pdf/edit';
import { mergePlan } from '@/lib/pdf/ranges';
import { PdfDropzone } from './pdf/PdfDropzone';

type Entry = { id: number; file: File; doc: PDFDocument; pages: number };
let counter = 0;

export function PdfMerger() {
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
      if (items.length + added.length >= MAX_PDF_FILES) { msgs.push(`Only ${MAX_PDF_FILES} files at a time. Skipped ${file.name}.`); continue; }
      try {
        const doc = await loadPdf(await readFileBytes(file), file.name);
        added.push({ id: ++counter, file, doc, pages: doc.getPageCount() });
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

  const plan = mergePlan(items.map((i) => i.pages));

  const merge = async () => {
    setBusy(true);
    setResult('');
    try {
      const bytes = await mergePdfs(items.map((i) => i.doc));
      const blob = new Blob([bytes as BlobPart], { type: 'application/pdf' });
      download(blob, 'merged.pdf');
      setResult(`Merged ${items.length} files into one ${plan.total} page PDF (${formatBytes(blob.size)}).`);
    } catch (e) {
      setMessages([e instanceof Error ? e.message : 'The PDFs could not be merged.']);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="tool-box" aria-label="PDF merger">
      <PdfDropzone onFiles={addFiles} loading={loading} multiple />
      {messages.length > 0 && <ul className="error-list" role="alert">{messages.map((m) => <li key={m}>{m}</li>)}</ul>}
      {items.length > 0 && (
        <>
          <ol className="pdf-list" aria-label="Files in order">
            {items.map((it, i) => (
              <li key={it.id} className="pdf-item">
                <span className="pdf-name"><strong>{i + 1}.</strong> {it.file.name} <small className="muted">{it.pages} {it.pages === 1 ? 'page' : 'pages'} · {formatBytes(it.file.size)}</small></span>
                <span className="pdf-buttons">
                  <button type="button" className="btn btn-quiet" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move ${it.file.name} up`}>↑</button>
                  <button type="button" className="btn btn-quiet" onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label={`Move ${it.file.name} down`}>↓</button>
                  <button type="button" className="btn btn-quiet" onClick={() => setItems((p) => p.filter((x) => x.id !== it.id))} aria-label={`Remove ${it.file.name}`}>Remove</button>
                </span>
              </li>
            ))}
          </ol>
          <p role="status" data-testid="merge-total">{items.length} {items.length === 1 ? 'file' : 'files'}, {plan.total} {plan.total === 1 ? 'page' : 'pages'} in total.{items.length < 2 && ' Add at least one more file to merge.'}</p>
          <div className="actions">
            <button type="button" className="btn btn-primary" onClick={merge} disabled={busy || items.length < 2}>{busy ? 'Merging…' : 'Merge PDFs'}</button>
            <button type="button" className="btn" onClick={() => { setItems([]); setMessages([]); setResult(''); }}>Clear all</button>
          </div>
          {result && <p role="status" data-testid="merge-result">{result}</p>}
        </>
      )}
    </section>
  );
}
