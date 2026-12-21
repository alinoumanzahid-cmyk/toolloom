'use client';

import { useState } from 'react';
import { download } from '@/lib/image/codec';
import { baseName, checkPdfFile, readFileBytes } from '@/lib/pdf/edit';
import { openWithPdfJs } from '@/lib/pdf/pdfjs';
import { hasAnyText, joinPages, piecesToText } from '@/lib/pdf/text';
import { useScreen } from '@/i18n/Screen';
import { PdfDropzone } from './pdf/PdfDropzone';

export function PdfToText() {
  const { s, p } = useScreen();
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
      for (let n = 1; n <= pdf.numPages; n++) {
        setProgress(s('progress', { page: n, total: pdf.numPages }));
        const page = await pdf.getPage(n);
        const content = await page.getTextContent();
        out.push(piecesToText(content.items.filter((it): it is Extract<typeof it, { str: string }> => 'str' in it)));
        page.cleanup();
      }
      await pdf.loadingTask.destroy();
      setFile(f); setPages(out);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : s('error.unreadable'));
    } finally { setLoading(false); setProgress(''); }
  };

  const text = joinPages(pages, headings);
  const empty = file !== null && !hasAnyText(pages);
  const copy = async () => { try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { setMessage(s('error.copyBlocked')); } };

  return (
    <section className="tool-box" aria-label={s('ariaLabel')}>
      {!file && <PdfDropzone onFiles={onFiles} loading={loading} multiple={false} />}
      {progress && <p role="status">{progress}</p>}
      {message && <p className="error" role="alert">{message}</p>}
      {file && (
        <>
          <p className="muted"><strong>{file.name}</strong> · <span data-testid="pt-pages">{p('pages', pages.length)}</span></p>
          {empty ? (
            <p className="error" role="status" data-testid="pt-empty">{s('empty')}</p>
          ) : (
            <>
              <label className="check"><input type="checkbox" checked={headings} onChange={(e) => setHeadings(e.target.checked)} /> {s('headings')}</label>
              <textarea className="wc-text" rows={14} readOnly value={text} aria-label={s('extractedText')} data-testid="pt-out" />
              <div className="actions">
                <button type="button" className="btn btn-primary" onClick={copy}>{copied ? s('common.copied') : s('copyText')}</button>
                <button type="button" className="btn" onClick={() => download(new Blob([text], { type: 'text/plain;charset=utf-8' }), `${baseName(file.name)}.txt`)}>{s('downloadTxt')}</button>
              </div>
            </>
          )}
          <div className="actions"><button type="button" className="btn btn-quiet" onClick={() => { setFile(null); setPages([]); setMessage(''); }}>{s('chooseAnother')}</button></div>
        </>
      )}
    </section>
  );
}
