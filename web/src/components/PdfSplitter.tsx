'use client';

import { useState } from 'react';
import { download } from '@/lib/image/codec';
import { baseName, copyPagesToNew } from '@/lib/pdf/edit';
import { parseRanges, splitEvery } from '@/lib/pdf/ranges';
import { buildZip } from '@/lib/zip';
import { PdfDropzone } from './pdf/PdfDropzone';
import { usePdfFile } from './pdf/usePdfFile';

type Mode = 'each' | 'every' | 'ranges';
const MAX_PARTS = 500;

export function PdfSplitter() {
  const { file, doc, pages, message, setMessage, loading, onFiles, reset } = usePdfFile();
  const [mode, setMode] = useState<Mode>('each');
  const [every, setEvery] = useState('3');
  const [ranges, setRanges] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState('');

  let groups: number[][] = [];
  let error = '';
  if (pages > 0) {
    if (mode === 'each') groups = splitEvery(pages, 1).parts.map(([a]) => [a]);
    else if (mode === 'every') {
      const n = Number(every);
      if (!Number.isInteger(n) || n < 1) error = 'Enter a whole number of pages, 1 or more.';
      else groups = splitEvery(pages, n).parts.map(([a, b]) => Array.from({ length: b - a + 1 }, (_, i) => a + i));
    } else if (ranges.trim() !== '') {
      const r = parseRanges(ranges, pages);
      if (r.ok) groups = r.groups; else error = r.error;
    }
    if (!error && groups.length > MAX_PARTS) error = `That would make ${groups.length} files. The limit is ${MAX_PARTS}.`;
  }

  const split = async () => {
    if (!doc || !file) return;
    setBusy(true);
    setResult('');
    try {
      const base = baseName(file.name);
      const width = String(groups.length).length;
      const parts: { name: string; data: Uint8Array }[] = [];
      for (let i = 0; i < groups.length; i++) {
        parts.push({ name: `${base}-part-${String(i + 1).padStart(width, '0')}.pdf`, data: await copyPagesToNew(doc, groups[i]) });
      }
      if (parts.length === 1) {
        download(new Blob([parts[0].data as BlobPart], { type: 'application/pdf' }), parts[0].name);
        setResult('Created 1 PDF.');
      } else {
        download(new Blob([buildZip(parts) as BlobPart], { type: 'application/zip' }), `${base}-split.zip`);
        setResult(`Created ${parts.length} PDFs in a ZIP file.`);
      }
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'The PDF could not be split.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="tool-box" aria-label="PDF splitter">
      {!doc && <PdfDropzone onFiles={onFiles} loading={loading} multiple={false} />}
      {message && <p className="error" role="alert">{message}</p>}
      {doc && file && (
        <>
          <p className="muted"><strong>{file.name}</strong> · <span data-testid="split-pages">{pages} {pages === 1 ? 'page' : 'pages'}</span></p>
          <fieldset className="checks">
            <legend>How to split</legend>
            <label className="check"><input type="radio" name="split-mode" checked={mode === 'each'} onChange={() => setMode('each')} /> One file for every page</label>
            <label className="check"><input type="radio" name="split-mode" checked={mode === 'every'} onChange={() => setMode('every')} /> A new file every N pages</label>
            <label className="check"><input type="radio" name="split-mode" checked={mode === 'ranges'} onChange={() => setMode('ranges')} /> Custom page ranges</label>
          </fieldset>
          {mode === 'every' && (
            <label className="field"><span>Pages per file</span><input type="number" min={1} step={1} inputMode="numeric" value={every} onChange={(e) => setEvery(e.target.value)} /></label>
          )}
          {mode === 'ranges' && (
            <label className="field"><span>Page ranges <small className="muted">for example 1-3, 4-6</small></span><input type="text" value={ranges} onChange={(e) => setRanges(e.target.value)} spellCheck={false} /></label>
          )}
          {error ? <p className="error" role="status">{error}</p> : (
            <p role="status" aria-live="polite" data-testid="split-plan">{groups.length > 0 ? `This will create ${groups.length} ${groups.length === 1 ? 'file' : 'files'}.` : 'Type the page ranges to split at.'}</p>
          )}
          <div className="actions">
            <button type="button" className="btn btn-primary" onClick={split} disabled={busy || groups.length === 0 || !!error}>{busy ? 'Splitting…' : 'Split PDF'}</button>
            <button type="button" className="btn" onClick={() => { reset(); setResult(''); }}>Choose another PDF</button>
          </div>
          {result && <p role="status" data-testid="split-result">{result}</p>}
        </>
      )}
    </section>
  );
}
