'use client';

import { useState } from 'react';
import { encodeImage } from '@/lib/image/codec';
import { formatBytes, outputName, savedPercent } from '@/lib/image/format';
import { useScreen } from '@/i18n/Screen';
import { Dropzone } from './Dropzone';
import { ImageList } from './ImageList';
import { useImageBatch, type ProcessResult } from './useImageBatch';

type Format = 'original' | 'image/webp' | 'image/jpeg';
type Settings = { quality: number; format: Format };

const MARK = '\u0001';

/** Renders a translated string where the {value} placeholder is shown in bold. */
function boldValue(text: string, value: string) {
  const [before, after = ''] = text.split(MARK);
  return (
    <>
      {before}
      <strong>{value}</strong>
      {after}
    </>
  );
}

export function ImageCompressor() {
  const { s, p } = useScreen();
  const [quality, setQuality] = useState(75);
  const [format, setFormat] = useState<Format>('original');

  const { items, messages, loading, addFiles, remove, clear, downloadAll } = useImageBatch<Settings>(
    { quality, format },
    async (d, file, cfg): Promise<ProcessResult> => {
      const target = cfg.format === 'original' ? file.type : cfg.format;
      const enc = await encodeImage(d.bitmap, d.width, d.height, target, cfg.quality / 100);
      if (enc.blob.size >= file.size) {
        return {
          blob: file,
          mime: file.type,
          name: file.name,
          width: d.width,
          height: d.height,
          note:
            file.type === 'image/png' && cfg.format === 'original'
              ? s('note.pngLossless')
              : s('note.alreadyOptimized'),
        };
      }
      return {
        blob: enc.blob,
        mime: enc.mime,
        name: outputName(file.name, enc.mime, '-compressed'),
        width: d.width,
        height: d.height,
        note: enc.fellBack ? s('note.fellBack') : undefined,
      };
    },
  );

  const done = items.filter((i) => i.result);
  const totalOriginal = done.reduce((sum, i) => sum + i.file.size, 0);
  const totalResult = done.reduce((sum, i) => sum + i.result!.blob.size, 0);

  return (
    <section className="tool-box" aria-label={s('ariaLabel')}>
      <Dropzone onFiles={addFiles} loading={loading} />
      {messages.length > 0 && (
        <ul className="error-list" role="alert">
          {messages.map((m) => (
            <li key={m}>{m}</li>
          ))}
        </ul>
      )}

      <div className="controls">
        <label className="field">
          <span>{boldValue(s('quality', { value: MARK }), `${quality}%`)}</span>
          <input
            type="range"
            min={10}
            max={100}
            step={1}
            value={quality}
            onChange={(e) => setQuality(Number(e.target.value))}
            aria-label={s('qualityAria')}
          />
        </label>
        <label className="field">
          <span>{s('outputFormat')}</span>
          <select value={format} onChange={(e) => setFormat(e.target.value as Format)}>
            <option value="original">{s('format.original')}</option>
            <option value="image/webp">{s('format.webp')}</option>
            <option value="image/jpeg">{s('format.jpeg')}</option>
          </select>
        </label>
      </div>

      {items.length > 0 && (
        <>
          <div className="summary" aria-live="polite">
            <span>{p('images', items.length)}</span>
            {done.length > 0 && (
              <span>
                {boldValue(
                  s('summary.saved', {
                    original: formatBytes(totalOriginal),
                    result: MARK,
                    percent: savedPercent(totalOriginal, totalResult),
                  }),
                  formatBytes(totalResult),
                )}
              </span>
            )}
          </div>
          <div className="actions">
            <button type="button" className="btn btn-primary" disabled={done.length === 0} onClick={() => downloadAll('compressed-images.zip')}>
              {done.length > 1 ? s('downloadAll') : s('common.download')}
            </button>
            <button type="button" className="btn" onClick={clear}>{s('clearAll')}</button>
          </div>
          <ImageList
            items={items}
            onRemove={remove}
            stats={(it) => (
              <>
                <span>{boldValue(s('stat.original', { value: MARK }), formatBytes(it.file.size))}</span>
                <span>{boldValue(s('stat.compressed', { value: MARK }), formatBytes(it.result!.blob.size))}</span>
                <span className="badge">{s('stat.saved', { percent: savedPercent(it.file.size, it.result!.blob.size) })}</span>
              </>
            )}
          />
        </>
      )}
    </section>
  );
}
