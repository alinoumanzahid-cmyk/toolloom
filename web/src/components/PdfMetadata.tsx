'use client';

import { useState } from 'react';
import { checkPdfFile, loadPdf, readFileBytes } from '@/lib/pdf/edit';
import { readInfo, type PdfInfo } from '@/lib/pdf/tools';
import { formatBytes } from '@/lib/image/format';
import { useScreen } from '@/i18n/Screen';
import { PdfDropzone } from './pdf/PdfDropzone';

const ROWS: [keyof PdfInfo, string][] = [
  ['title', 'row.title'], ['author', 'row.author'], ['subject', 'row.subject'], ['keywords', 'row.keywords'], ['creator', 'row.creator'], ['producer', 'row.producer'],
  ['created', 'row.created'], ['modified', 'row.modified'], ['pages', 'row.pages'], ['version', 'row.version'], ['pageSize', 'row.pageSize'],
];
// s('row.title') s('row.author') s('row.subject') s('row.keywords') s('row.creator') s('row.producer')
// s('row.created') s('row.modified') s('row.pages') s('row.version') s('row.pageSize')

export function PdfMetadata() {
  const { s } = useScreen();
  const [info, setInfo] = useState<(PdfInfo & { name: string; size: number }) | null>(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const localize = (v: string) => (v === 'Not set' ? s('notSet') : v === 'Unknown' ? s('unknown') : v);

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
      setMessage(e instanceof Error ? e.message : s('common.pdf.unreadable'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="tool-box" aria-label={s('ariaLabel')}>
      {!info && <PdfDropzone onFiles={onFiles} loading={loading} multiple={false} />}
      {message && <p className="error" role="alert">{message}</p>}
      {info && (
        <>
          <p className="muted"><strong>{info.name}</strong> · {formatBytes(info.size)}</p>
          <dl className="result-list" data-testid="meta-list">
            {ROWS.map(([k, labelKey]) => (
              <div key={k}><dt>{s(labelKey)}</dt><dd data-testid={`meta-${k}`}>{k === 'pages' ? String(info[k]) : localize(String(info[k]))}</dd></div>
            ))}
          </dl>
          <p className="muted note">{s('note')}</p>
          <div className="actions"><button type="button" className="btn" onClick={() => { setInfo(null); setMessage(''); }}>{s('chooseAnother')}</button></div>
        </>
      )}
    </section>
  );
}
