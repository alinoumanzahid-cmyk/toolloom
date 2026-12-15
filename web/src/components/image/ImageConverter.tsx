'use client';

import { useState } from 'react';
import { encodeImage } from '@/lib/image/codec';
import { convertNote, formatLabel } from '@/lib/image/convert';
import { formatBytes, outputName } from '@/lib/image/format';
import { Dropzone } from './Dropzone';
import { ImageList } from './ImageList';
import { useImageBatch, type ProcessResult } from './useImageBatch';

type Target = 'image/jpeg' | 'image/png' | 'image/webp';
const TARGETS: [Target, string][] = [['image/jpeg', 'JPG'], ['image/png', 'PNG'], ['image/webp', 'WebP']];

export function ImageConverter() {
  const [target, setTarget] = useState<Target>('image/jpeg');
  const [quality, setQuality] = useState(90);

  const { items, messages, loading, addFiles, remove, clear, downloadAll } = useImageBatch(
    { target, quality },
    async (d, file, s): Promise<ProcessResult> => {
      const enc = await encodeImage(d.bitmap, d.width, d.height, s.target, s.quality / 100);
      const notes = [convertNote(file.type, enc.mime)];
      if (enc.fellBack) notes.push('Your browser cannot save the chosen format, so PNG was used.');
      return {
        blob: enc.blob,
        mime: enc.mime,
        name: outputName(file.name, enc.mime, ''),
        width: d.width,
        height: d.height,
        note: notes.filter(Boolean).join(' ') || undefined,
      };
    },
  );
  const done = items.filter((i) => i.result);

  return (
    <section className="tool-box" aria-label="Image converter">
      <Dropzone onFiles={addFiles} loading={loading} />
      {messages.length > 0 && (
        <ul className="error-list" role="alert">
          {messages.map((m) => <li key={m}>{m}</li>)}
        </ul>
      )}
      <div className="tabs" role="tablist" aria-label="Convert to">
        {TARGETS.map(([m, label]) => (
          <button key={m} role="tab" aria-selected={target === m} className={`tab${target === m ? ' tab-active' : ''}`} onClick={() => setTarget(m)}>
            Convert to {label}
          </button>
        ))}
      </div>
      {target !== 'image/png' && (
        <div className="controls">
          <label className="field">
            <span>Quality: <strong>{quality}%</strong></span>
            <input type="range" min={10} max={100} value={quality} onChange={(e) => setQuality(Number(e.target.value))} aria-label="Conversion quality" />
          </label>
        </div>
      )}
      {items.length > 0 && (
        <>
          <div className="actions">
            <button type="button" className="btn btn-primary" disabled={done.length === 0} onClick={() => downloadAll('converted-images.zip')}>
              {done.length > 1 ? 'Download all (ZIP)' : 'Download'}
            </button>
            <button type="button" className="btn" onClick={clear}>Clear all</button>
          </div>
          <ImageList
            items={items}
            onRemove={remove}
            stats={(it) => (
              <>
                <span>{formatLabel(it.file.type)} <strong>{formatBytes(it.file.size)}</strong></span>
                <span>→ {formatLabel(it.result!.mime)} <strong>{formatBytes(it.result!.blob.size)}</strong></span>
              </>
            )}
          />
        </>
      )}
    </section>
  );
}
