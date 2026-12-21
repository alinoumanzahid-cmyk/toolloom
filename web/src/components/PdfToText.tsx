'use client';

import { useState } from 'react';
import { download } from '@/lib/image/codec';
import { baseName, checkPdfFile, readFileBytes } from '@/lib/pdf/edit';
import { openWithPdfJs } from '@/lib/pdf/pdfjs';
import { hasAnyText, joinPages, piecesToText } from '@/lib/pdf/text';
import { PdfDropzone } from './pdf/PdfDropzone';

export function PdfToText() {
  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState<string[]>([]);
  const [headings, setHeadings] = useState(false);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState('');
  const [copied, setCopied] = useState(false);

  const onFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    const problem = checkPdfFile(f);
    if (problem) { setMessage(problem); return; }
    setLoading(true); setMessage(''); setPages([]);
    try {
      const pdf = await openWithPdfJs(await readFileBytes(f), f.name);
      const out: string[] = [];
      for (let p = 1; p <= pdf.numPages; p++) {
        setProgress(`Reading page ${p} of ${pdf.numPages}…`);
        const page = await pdf.getPage(p);
        const content = await page.getTextContent();
        out.push(piecesToText(content.items.filter((it): it is Extract<typeof it, { str: string }> => 'str' in it)));
        page.cleanup();
      }
      await pdf.loadingTask.destroy();
      setFile(f); setPages(out);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'The PDF could not be read.');
    } finally { setLoading(false); setProgress(''); }
  };

  const text = joinPages(pages, headings);
  const empty = file !== null && !hasAnyText(pages);
  const copy = async () => { try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { setMessage('Copying was blocked. Select the text and copy it yourself.'); } };

  return (
    <section className="tool-box" aria-label="PDF to text">
      {!file && <PdfDropzone onFiles={onFiles} loading={loading} multiple={false} />}
      {progress && <p role="status">{progress}</p>}
      {message && <p className="error" role="alert">{message}</p>}
      {file && (
        <>
          <p className="muted"><strong>{file.name}</strong> · <span data-testid="pt-pages">{pages.length} {pages.length === 1 ? 'page' : 'pages'}</span></p>
          {empty ? (
            <p className="error" role="status" data-testid="pt-empty">No text was found. This PDF is probably a scan or a photo of a document, so its words are pictures. This tool cannot read pictures of text.</p>
          ) : (
            <>
              <label className="check"><input type="checkbox" checked={headings} onChange={(e) => setHeadings(e.target.checked)} /> Add a &ldquo;Page n&rdquo; heading before each page</label>
              <textarea className="wc-text" rows={14} readOnly value={text} aria-label="Extracted text" data-testid="pt-out" />
              <div className="actions">
                <button type="button" className="btn btn-primary" onClick={copy}>{copied ? 'Copied' : 'Copy text'}</button>
                <button type="button" className="btn" onClick={() => download(new Blob([text], { type: 'text/plain;charset=utf-8' }), `${baseName(file.name)}.txt`)}>Download .txt</button>
              </div>
            </>
          )}
          <div className="actions"><button type="button" className="btn btn-quiet" onClick={() => { setFile(null); setPages([]); setMessage(''); }}>Choose another PDF</button></div>
        </>
      )}
    </section>
  );
}
