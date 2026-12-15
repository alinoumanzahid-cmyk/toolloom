'use client';

import { useState } from 'react';
import { formatBytes, outputName } from '@/lib/image/format';
import { drawTransformed, rotatedSize, turn, type Rotation } from '@/lib/image/rotate';
import { Dropzone } from './Dropzone';
import { ImageList } from './ImageList';
import { useImageBatch, type ProcessResult } from './useImageBatch';

export function ImageRotator() {
  const [rotation, setRotation] = useState<Rotation>(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);

  const { items, messages, loading, addFiles, remove, clear, downloadAll } = useImageBatch(
    { rotation, flipH, flipV },
    async (d, file, s): Promise<ProcessResult> => {
      const canvas = drawTransformed(d.bitmap, s.rotation, s.flipH, s.flipV);
      const mime = file.type;
      const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, mime, mime === 'image/png' ? undefined : 0.92));
      const size = rotatedSize(d.width, d.height, s.rotation);
      canvas.width = 0;
      canvas.height = 0;
      if (!blob) throw new Error('The image could not be saved. Try a smaller image.');
      const fellBack = blob.type !== mime;
      return {
        blob,
        mime: blob.type,
        name: outputName(file.name, blob.type, '-rotated'),
        width: size.width,
        height: size.height,
        note: fellBack ? 'Your browser cannot save this format, so PNG was used.' : undefined,
      };
    },
  );
  const done = items.filter((i) => i.result);
  const changed = rotation !== 0 || flipH || flipV;

  return (
    <section className="tool-box" aria-label="Image rotator">
      <Dropzone onFiles={addFiles} loading={loading} />
      {messages.length > 0 && (
        <ul className="error-list" role="alert">
          {messages.map((m) => <li key={m}>{m}</li>)}
        </ul>
      )}
      <div className="mode-row" role="group" aria-label="Rotate and flip">
        <button type="button" className="btn" onClick={() => setRotation((r) => turn(r, -90))}>Rotate left 90°</button>
        <button type="button" className="btn" onClick={() => setRotation((r) => turn(r, 90))}>Rotate right 90°</button>
        <button type="button" className="btn" onClick={() => setRotation((r) => turn(turn(r, 90), 90))}>Rotate 180°</button>
        <button type="button" className={`btn${flipH ? ' btn-primary' : ''}`} aria-pressed={flipH} onClick={() => setFlipH((v) => !v)}>Flip horizontally</button>
        <button type="button" className={`btn${flipV ? ' btn-primary' : ''}`} aria-pressed={flipV} onClick={() => setFlipV((v) => !v)}>Flip vertically</button>
        <button type="button" className="btn btn-quiet" disabled={!changed} onClick={() => { setRotation(0); setFlipH(false); setFlipV(false); }}>Reset</button>
      </div>
      <p className="muted note" data-testid="rot-state">Turned {rotation}° clockwise{flipH ? ', flipped horizontally' : ''}{flipV ? ', flipped vertically' : ''}.</p>
      {items.length > 0 && (
        <>
          <div className="actions">
            <button type="button" className="btn btn-primary" disabled={done.length === 0} onClick={() => downloadAll('rotated-images.zip')}>
              {done.length > 1 ? 'Download all (ZIP)' : 'Download'}
            </button>
            <button type="button" className="btn" onClick={clear}>Clear all</button>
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
