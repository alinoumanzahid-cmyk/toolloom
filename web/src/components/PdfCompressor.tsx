'use client';

import { useState } from 'react';
import { download } from '@/lib/image/codec';
import { formatBytes, savedPercent } from '@/lib/image/format';
import { LEVELS, compressImages, type CompressStats, type Level } from '@/lib/pdf/compress';
import { baseName, loadPdf, readFileBytes } from '@/lib/pdf/edit';
import { recompressJpeg } from '@/lib/pdf/jpeg-canvas';
import { tidyPdf } from '@/lib/pdf/tidy';
import { useScreen } from '@/i18n/Screen';
import { PdfDropzone } from './pdf/PdfDropzone';
import { usePdfFile } from './pdf/usePdfFile';

type Result = { blob: Blob; stats: CompressStats };

export function PdfCompressor() {
  const { s, p } = useScreen();
  const { file, doc, pages, message, setMessage, loading, onFiles, reset } = usePdfFile();
  const [level, setLevel] = useState<Level>('medium');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');
  const [result, setResult] = useState<Result | null>(null);

  const run = async (chosen: Level) => {
    if (!file) return;
    setBusy(true);
    setResult(null);
    setMessage('');
    try {
      // Load a fresh copy each time so a second run never recompresses already compressed images.
      const fresh = await loadPdf(await readFileBytes(file), file.name);
      const stats = await compressImages(fresh, chosen, recompressJpeg, (d, t) => setProgress(t > 0 ? s('progress', { n: Math.min(d + 1, t), total: t }) : ''));
      await tidyPdf(fresh);
      const bytes = await fresh.save();
      setResult({ blob: new Blob([bytes as BlobPart], { type: 'application/pdf' }), stats });
    } catch (e) {
      setMessage(e instanceof Error ? e.message : s('error.failed'));
    } finally {
      setBusy(false);
      setProgress('');
    }
  };

  const levelText: Record<Level, { label: string; hint: string }> = {
    low: { label: s('level.low'), hint: s('level.low.hint') },
    medium: { label: s('level.medium'), hint: s('level.medium.hint') },
    high: { label: s('level.high'), hint: s('level.high.hint') },
  };
  const [savedBefore, savedAfter] = s('saved', { percent: '\u0000' }).split('\u0000');
  const smaller = result && file ? result.blob.size < file.size : false;
  return (
    <section className="tool-box" aria-label={s('label')}>
      {!doc && <PdfDropzone onFiles={onFiles} loading={loading} multiple={false} />}
      {message && <p className="error" role="alert">{message}</p>}
      {doc && file && (
        <>
          <p className="muted"><strong>{file.name}</strong> · {p('pages', pages)} · <span data-testid="pc-original">{formatBytes(file.size)}</span></p>
          <fieldset className="checks">
            <legend>{s('level.legend')}</legend>
            {LEVELS.map((l) => (
              <label key={l.id} className="check"><input type="radio" name="pc-level" checked={level === l.id} onChange={() => { setLevel(l.id); setResult(null); }} /> {levelText[l.id].label} <small className="muted">({levelText[l.id].hint})</small></label>
            ))}
          </fieldset>
          <div className="actions">
            <button type="button" className="btn btn-primary" onClick={() => run(level)} disabled={busy}>{busy ? s('compressing') : s('compress')}</button>
            <button type="button" className="btn" onClick={() => { reset(); setResult(null); }} disabled={busy}>{s('chooseAnother')}</button>
          </div>
          {progress && <p role="status" aria-live="polite">{progress}</p>}
          {result && (
            <div role="status" aria-live="polite" data-testid="pc-result">
              {smaller ? (
                <>
                  <p className="calc-result">{formatBytes(file.size)} → <strong data-testid="pc-new">{formatBytes(result.blob.size)}</strong> {savedBefore}<strong data-testid="pc-saved">{savedPercent(file.size, result.blob.size)}%</strong>{savedAfter}</p>
                  {result.stats.images > 0 && <p className="muted note">{s('recompressed', { replaced: result.stats.replaced, images: result.stats.images })}</p>}
                  <div className="actions"><button type="button" className="btn btn-primary" onClick={() => download(result.blob, `${baseName(file.name)}-compressed.pdf`)}>{s('downloadCompressed')}</button></div>
                </>
              ) : (
                <p data-testid="pc-nosave">{result.stats.images === 0 ? s('noSave.noImages') : s('noSave.withImages', { eligible: result.stats.eligible, images: result.stats.images })}</p>
              )}
            </div>
          )}
        </>
      )}
    </section>
  );
}
