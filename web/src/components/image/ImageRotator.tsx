'use client';

import { useState } from 'react';
import { formatBytes, outputName } from '@/lib/image/format';
import { drawTransformed, rotatedSize, turn, type Rotation } from '@/lib/image/rotate';
import { useScreen } from '@/i18n/Screen';
import { Dropzone } from './Dropzone';
import { ImageList } from './ImageList';
import { useImageBatch, type ProcessResult } from './useImageBatch';

export function ImageRotator() {
  const { s } = useScreen();
  const [rotation, setRotation] = useState<Rotation>(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);

  const { items, messages, loading, addFiles, remove, clear, downloadAll } = useImageBatch(
    { rotation, flipH, flipV },
    async (d, file, opts): Promise<ProcessResult> => {
      const canvas = drawTransformed(d.bitmap, opts.rotation, opts.flipH, opts.flipV);
      const mime = file.type;
      const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, mime, mime === 'image/png' ? undefined : 0.92));
      const size = rotatedSize(d.width, d.height, opts.rotation);
      canvas.width = 0;
      canvas.height = 0;
      if (!blob) throw new Error(s('error.saveFailed'));
      const fellBack = blob.type !== mime;
      return {
        blob,
        mime: blob.type,
        name: outputName(file.name, blob.type, '-rotated'),
        width: size.width,
        height: size.height,
        note: fellBack ? s('note.pngFallback') : undefined,
      };
    },
  );
  const done = items.filter((i) => i.result);
  const changed = rotation !== 0 || flipH || flipV;

  return (
    <section className="tool-box" aria-label={s('ariaLabel')}>
      <Dropzone onFiles={addFiles} loading={loading} />
      {messages.length > 0 && (
        <ul className="error-list" role="alert">
          {messages.map((m) => <li key={m}>{m}</li>)}
        </ul>
      )}
      <div className="mode-row" role="group" aria-label={s('groupLabel')}>
        <button type="button" className="btn" onClick={() => setRotation((r) => turn(r, -90))}>{s('rotateLeft')}</button>
        <button type="button" className="btn" onClick={() => setRotation((r) => turn(r, 90))}>{s('rotateRight')}</button>
        <button type="button" className="btn" onClick={() => setRotation((r) => turn(turn(r, 90), 90))}>{s('rotate180')}</button>
        <button type="button" className={`btn${flipH ? ' btn-primary' : ''}`} aria-pressed={flipH} onClick={() => setFlipH((v) => !v)}>{s('flipH')}</button>
        <button type="button" className={`btn${flipV ? ' btn-primary' : ''}`} aria-pressed={flipV} onClick={() => setFlipV((v) => !v)}>{s('flipV')}</button>
        <button type="button" className="btn btn-quiet" disabled={!changed} onClick={() => { setRotation(0); setFlipH(false); setFlipV(false); }}>{s('common.reset')}</button>
      </div>
      <p className="muted note" data-testid="rot-state">{s('state', { rotation, flips: `${flipH ? s('state.flipH') : ''}${flipV ? s('state.flipV') : ''}` })}</p>
      {items.length > 0 && (
        <>
          <div className="actions">
            <button type="button" className="btn btn-primary" disabled={done.length === 0} onClick={() => downloadAll('rotated-images.zip')}>
              {done.length > 1 ? s('downloadAll') : s('common.download')}
            </button>
            <button type="button" className="btn" onClick={clear}>{s('clearAll')}</button>
          </div>
          <ImageList
            items={items}
            onRemove={remove}
            stats={(it) => (
              <>
                <span>{it.width}×{it.height} → <strong data-testid="rot-size">{it.result!.width}×{it.result!.height}</strong></span>
                <span>{formatBytes(it.result!.blob.size)}</span>
              </>
            )}
          />
        </>
      )}
    </section>
  );
}
