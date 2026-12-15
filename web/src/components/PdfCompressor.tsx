'use client';

import { useState } from 'react';
import { download } from '@/lib/image/codec';
import { formatBytes, savedPercent } from '@/lib/image/format';
import { LEVELS, compressImages, type CompressStats, type Level } from '@/lib/pdf/compress';
import { baseName, loadPdf, readFileBytes } from '@/lib/pdf/edit';
import { recompressJpeg } from '@/lib/pdf/jpeg-canvas';
import { PdfDropzone } from './pdf/PdfDropzone';
import { usePdfFile } from './pdf/usePdfFile';

type Result = { blob: Blob; stats: CompressStats };

export function PdfCompressor() {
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
      const stats = await compressImages(fresh, chosen, recompressJpeg, (d, t) => setProgress(t > 0 ? `Compressing image ${Math.min(d + 1, t)} of ${t}…` : ''));
      const bytes = await fresh.save();
      setResult({ blob: new Blob([bytes as BlobPart], { type: 'application/pdf' }), stats });
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'The PDF could not be compressed.');
    } finally {
      setBusy(false);
      setProgress('');
    }
  };

  const smaller = result && file ? result.blob.size < file.size : false;
  return (
    <section className="tool-box" aria-label="PDF compressor">
      {!doc && <PdfDropzone onFiles={onFiles} loading={loading} multiple={false} />}
      {message && <p className="error" role="alert">{message}</p>}
      {doc && file && (
        <>
          <p className="muted"><strong>{file.name}</strong> · {pages} {pages === 1 ? 'page' : 'pages'} · <span data-testid="pc-original">{formatBytes(file.size)}</span></p>
          <fieldset className="checks">
            <legend>Compression level</legend>
            {LEVELS.map((l) => (
              <label key={l.id} className="check"><input type="radio" name="pc-level" checked={level === l.id} onChange={() => { setLevel(l.id); setResult(null); }} /> {l.label} <small className="muted">({l.hint})</small></label>
            ))}
          </fieldset>
          <div className="actions">
            <button type="button" className="btn btn-primary" onClick={() => run(level)} disabled={busy}>{busy ? 'Compressing…' : 'Compress PDF'}</button>
            <button type="button" className="btn" onClick={() => { reset(); setResult(null); }} disabled={busy}>Choose another PDF</button>
          </div>
          {progress && <p role="status" aria-live="polite">{progress}</p>}
          {result && (
            <div role="status" aria-live="polite" data-testid="pc-result">
              {smaller ? (
                <>
                  <p className="calc-result">{formatBytes(file.size)} → <strong data-testid="pc-new">{formatBytes(result.blob.size)}</strong> (saved <strong data-testid="pc-saved">{savedPercent(file.size, result.blob.size)}%</strong>)</p>
                  <p className="muted note">{result.stats.replaced} of {result.stats.images} images were recompressed.</p>
                  <div className="actions"><button type="button" className="btn btn-primary" onClick={() => download(result.blob, `${baseName(file.name)}-compressed.pdf`)}>Download compressed PDF</button></div>
                </>
              ) : (
                <p data-testid="pc-nosave">This PDF could not be made smaller.{result.stats.images === 0 ? ' It has no pictures, so it is mostly text and is already compact.' : ` ${result.stats.eligible} of its ${result.stats.images} images could be recompressed, and none got smaller. Try a stronger level.`}</p>
              )}
            </div>
          )}
        </>
      )}
    </section>
  );
}
