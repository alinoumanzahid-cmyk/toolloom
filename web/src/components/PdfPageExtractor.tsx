'use client';

import { useState } from 'react';
import { download } from '@/lib/image/codec';
import { baseName, copyPagesToNew } from '@/lib/pdf/edit';
import { pagesAfterDelete, parseRanges } from '@/lib/pdf/ranges';
import { PdfDropzone } from './pdf/PdfDropzone';
import { usePdfFile } from './pdf/usePdfFile';

export function PdfPageExtractor({ lockedMode }: { lockedMode?: 'delete' } = {}) {
  const { file, doc, pages, message, setMessage, loading, onFiles, reset } = usePdfFile();
  const [mode, setMode] = useState<'keep' | 'delete'>(lockedMode ?? 'keep');
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState('');

  let selected: number[] = [];
  let error = '';
  if (pages > 0 && input.trim() !== '') {
    if (mode === 'keep') {
      const r = parseRanges(input, pages);
      if (r.ok) selected = r.groups.flat(); else error = r.error;
    } else {
      const r = pagesAfterDelete(pages, input);
      if (r.ok) selected = r.pages; else error = r.error;
    }
  }

  const create = async () => {
    if (!doc || !file) return;
    setBusy(true);
    setResult('');
    try {
      const bytes = await copyPagesToNew(doc, selected);
      download(new Blob([bytes as BlobPart], { type: 'application/pdf' }), `${baseName(file.name)}-${lockedMode ? 'pages-deleted' : 'extracted'}.pdf`);
      setResult(`Created a ${selected.length} page PDF.`);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'The PDF could not be created.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="tool-box" aria-label={lockedMode ? 'PDF page deleter' : 'PDF page extractor'}>
      {!doc && <PdfDropzone onFiles={onFiles} loading={loading} multiple={false} />}
      {message && <p className="error" role="alert">{message}</p>}
      {doc && file && (
        <>
          <p className="muted"><strong>{file.name}</strong> · <span data-testid="extract-pages">{pages} {pages === 1 ? 'page' : 'pages'}</span></p>
          {!lockedMode && <fieldset className="checks">
            <legend>What to do with the pages you type</legend>
            <label className="check"><input type="radio" name="extract-mode" checked={mode === 'keep'} onChange={() => setMode('keep')} /> Keep only these pages</label>
            <label className="check"><input type="radio" name="extract-mode" checked={mode === 'delete'} onChange={() => setMode('delete')} /> Delete these pages</label>
          </fieldset>}
          <label className="field"><span>{lockedMode ? 'Pages to delete' : 'Pages'} <small className="muted">for example 1, 3-5, 8</small></span><input type="text" value={input} onChange={(e) => setInput(e.target.value)} spellCheck={false} /></label>
          {error ? <p className="error" role="status">{error}</p> : (
            <p role="status" aria-live="polite" data-testid="extract-plan">
              {selected.length > 0 ? `The new PDF will have ${selected.length} ${selected.length === 1 ? 'page' : 'pages'}: ${selected.length > 30 ? `${selected.slice(0, 30).join(', ')}…` : selected.join(', ')}` : lockedMode ? 'Type the pages to delete.' : 'Type the pages.'}
            </p>
          )}
          <div className="actions">
            <button type="button" className="btn btn-primary" onClick={create} disabled={busy || selected.length === 0}>{busy ? 'Creating…' : 'Create PDF'}</button>
            <button type="button" className="btn" onClick={() => { reset(); setResult(''); setInput(''); }}>Choose another PDF</button>
          </div>
          {result && <p role="status" data-testid="extract-result">{result}</p>}
        </>
      )}
    </section>
  );
}
