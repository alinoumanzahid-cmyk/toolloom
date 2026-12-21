'use client';

import { useState } from 'react';
import { encodeImage } from '@/lib/image/codec';
import { formatBytes, outputName } from '@/lib/image/format';
import { MAX_FILE_BYTES } from '@/lib/image/validate';
import { Dropzone } from './Dropzone';
import { ImageList } from './ImageList';
import { useImageBatch, type ProcessResult } from './useImageBatch';

type Target = 'image/jpeg' | 'image/png';
const check = (f: File): string | null => {
  if (!/\.avif$/i.test(f.name) && f.type !== 'image/avif') return `${f.name}: this tool takes AVIF images.`;
  if (f.size === 0) return `${f.name}: the file is empty.`;
  if (f.size > MAX_FILE_BYTES) return `${f.name}: larger than 50 MB.`;
  return null;
};

export function AvifToJpg() {
  const [target, setTarget] = useState<Target>('image/jpeg');
  const [quality, setQuality] = useState(90);

  const { items, messages, loading, addFiles, remove, clear, downloadAll } = useImageBatch(
    { target, quality },
    async (d, file, s): Promise<ProcessResult> => {
      const enc = await encodeImage(d.bitmap, d.width, d.height, s.target, s.quality / 100);
      return { blob: enc.blob, mime: enc.mime, name: outputName(file.name, enc.mime, ''), width: d.width, height: d.height };
    },
    { check },
  );
  const done = items.filter((i) => i.result);

  return (
    <section className="tool-box" aria-label="AVIF converter">
      <Dropzone onFiles={addFiles} loading={loading} text={{ title: 'Drag and drop AVIF images here', reading: 'Reading images…', hint: 'AVIF, up to 50 MB each. Your browser needs to be able to open AVIF (all current browsers can).', button: 'Choose AVIF images', accept: '.avif,image/avif', label: 'Choose AVIF images' }} />
      {messages.length > 0 && (
        <ul className="error-list" role="alert">{messages.map((m) => <li key={m}>{m}</li>)}</ul>
      )}
      <div className="tabs" role="tablist" aria-label="Convert to">
        {([['image/jpeg', 'JPG'], ['image/png', 'PNG']] as [Target, string][]).map(([m, label]) => (
          <button key={m} role="tab" aria-selected={target === m} className={`tab${target === m ? ' tab-active' : ''}`} onClick={() => setTarget(m)}>Convert to {label}</button>
        ))}
      </div>
      {target === 'image/jpeg' && (
        <div className="controls">
          <label className="field">
            <span>Quality: <strong>{quality}%</strong></span>
            <input type="range" min={10} max={100} value={quality} onChange={(e) => setQuality(Number(e.target.value))} aria-label="JPG quality" />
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
                <span>AVIF <strong>{formatBytes(it.file.size)}</strong></span>
                <span>→ {it.result!.mime === 'image/png' ? 'PNG' : 'JPG'} <strong>{formatBytes(it.result!.blob.size)}</strong></span>
                <span>{it.width}×{it.height}</span>
              </>
            )}
          />
        </>
      )}
    </section>
  );
}
