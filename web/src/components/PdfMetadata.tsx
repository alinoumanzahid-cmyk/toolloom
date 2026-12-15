'use client';

import { useState } from 'react';
import { checkPdfFile, loadPdf, readFileBytes } from '@/lib/pdf/edit';
import { readInfo, type PdfInfo } from '@/lib/pdf/tools';
import { formatBytes } from '@/lib/image/format';
import { PdfDropzone } from './pdf/PdfDropzone';

const ROWS: [keyof PdfInfo, string][] = [
  ['title', 'Title'], ['author', 'Author'], ['subject', 'Subject'], ['keywords', 'Keywords'], ['creator', 'Created with'], ['producer', 'PDF producer'],
  ['created', 'Created'], ['modified', 'Last modified'], ['pages', 'Pages'], ['version', 'PDF version'], ['pageSize', 'First page size'],
];

export function PdfMetadata() {
  const [info, setInfo] = useState<(PdfInfo & { name: string; size: number }) | null>(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const onFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    const problem = checkPdfFile(f);
    if (problem) { setMessage(problem); return; }
    setLoading(true);
    try {
      const bytes = await readFileBytes(f);
      const doc = await loadPdf(bytes, f.name);
      setInfo({ ...readInfo(doc, bytes), name: f.name, size: f.size });
      setMessage('');
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'The PDF could not be read.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="tool-box" aria-label="PDF metadata viewer">
      {!info && <PdfDropzone onFiles={onFiles} loading={loading} multiple={false} />}
      {message && <p className="error" role="alert">{message}</p>}
      {info && (
        <>
          <p className="muted"><strong>{info.name}</strong> · {formatBytes(info.size)}</p>
          <dl className="result-list" data-testid="meta-list">
            {ROWS.map(([k, label]) => (
              <div key={k}><dt>{label}</dt><dd data-testid={`meta-${k}`}>{String(info[k])}</dd></div>
            ))}
          </dl>
          <p className="muted note">Shows the standard document properties stored in the PDF. Dates are shown in UTC.</p>
          <div className="actions"><button type="button" className="btn" onClick={() => { setInfo(null); setMessage(''); }}>Choose another PDF</button></div>
        </>
      )}
    </section>
  );
}
