'use client';

import { useState } from 'react';
import { useScreen } from '@/i18n/Screen';
import { encodeImage } from '@/lib/image/codec';
import { formatBytes, outputName } from '@/lib/image/format';
import { MAX_FILE_BYTES } from '@/lib/image/validate';
import { Dropzone } from './Dropzone';
import { ImageList } from './ImageList';
import { useImageBatch, type ProcessResult } from './useImageBatch';

type Target = 'image/jpeg' | 'image/png';

export function AvifToJpg() {
  const { s } = useScreen();
  const check = (f: File): string | null => {
    if (!/\.avif$/i.test(f.name) && f.type !== 'image/avif') return s('error.wrongType', { name: f.name });
    if (f.size === 0) return s('error.empty', { name: f.name });
    if (f.size > MAX_FILE_BYTES) return s('error.tooLarge', { name: f.name });
    return null;
  };
  const [target, setTarget] = useState<Target>('image/jpeg');
  const [quality, setQuality] = useState(90);

  const { items, messages, loading, addFiles, remove, clear, downloadAll } = useImageBatch(
    { target, quality },
    async (d, file, cfg): Promise<ProcessResult> => {
      const enc = await encodeImage(d.bitmap, d.width, d.height, cfg.target, cfg.quality / 100);
      return { blob: enc.blob, mime: enc.mime, name: outputName(file.name, enc.mime, ''), width: d.width, height: d.height };
    },
    { check },
  );
  const done = items.filter((i) => i.result);

  return (
    <section className="tool-box" aria-label={s('ariaLabel')}>
      <Dropzone onFiles={addFiles} loading={loading} text={{ title: s('drop.title'), reading: s('common.dropImages.reading'), hint: s('drop.hint'), button: s('drop.button'), accept: '.avif,image/avif', label: s('drop.button') }} />
      {messages.length > 0 && (
        <ul className="error-list" role="alert">{messages.map((m) => <li key={m}>{m}</li>)}</ul>
      )}
      <div className="tabs" role="tablist" aria-label={s('convertToLabel')}>
        {([['image/jpeg', 'JPG'], ['image/png', 'PNG']] as [Target, string][]).map(([m, label]) => (
          <button key={m} role="tab" aria-selected={target === m} className={`tab${target === m ? ' tab-active' : ''}`} onClick={() => setTarget(m)}>{s('convertTo', { format: label })}</button>
        ))}
      </div>
      {target === 'image/jpeg' && (
        <div className="controls">
          <label className="field">
            <span>{s('quality')}: <strong>{quality}%</strong></span>
            <input type="range" min={10} max={100} value={quality} onChange={(e) => setQuality(Number(e.target.value))} aria-label={s('qualityAria')} />
          </label>
        </div>
      )}
      {items.length > 0 && (
        <>
          <div className="actions">
            <button type="button" className="btn btn-primary" disabled={done.length === 0} onClick={() => downloadAll('converted-images.zip')}>
              {done.length > 1 ? s('downloadAllZip') : s('common.download')}
            </button>
            <button type="button" className="btn" onClick={clear}>{s('clearAll')}</button>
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
