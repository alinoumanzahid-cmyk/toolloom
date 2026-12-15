'use client';

import { useState } from 'react';
import { encodeImage } from '@/lib/image/codec';
import { formatBytes, outputName, savedPercent } from '@/lib/image/format';
import { Dropzone } from './Dropzone';
import { ImageList } from './ImageList';
import { useImageBatch, type ProcessResult } from './useImageBatch';

type Format = 'original' | 'image/webp' | 'image/jpeg';
type Settings = { quality: number; format: Format };

export function ImageCompressor() {
  const [quality, setQuality] = useState(75);
  const [format, setFormat] = useState<Format>('original');

  const { items, messages, loading, addFiles, remove, clear, downloadAll } = useImageBatch<Settings>(
    { quality, format },
    async (d, file, s): Promise<ProcessResult> => {
      const target = s.format === 'original' ? file.type : s.format;
      const enc = await encodeImage(d.bitmap, d.width, d.height, target, s.quality / 100);
      if (enc.blob.size >= file.size) {
        return {
          blob: file,
          mime: file.type,
          name: file.name,
          width: d.width,
          height: d.height,
          note:
            file.type === 'image/png' && s.format === 'original'
              ? 'PNG is lossless, so quality does not apply. Choose WebP or JPG to make it smaller. Original kept.'
              : 'This image is already well optimized. Original kept.',
        };
      }
      return {
        blob: enc.blob,
        mime: enc.mime,
        name: outputName(file.name, enc.mime, '-compressed'),
        width: d.width,
        height: d.height,
        note: enc.fellBack ? 'Your browser cannot save the chosen format, so PNG was used.' : undefined,
      };
    },
  );

  const done = items.filter((i) => i.result);
  const totalOriginal = done.reduce((s, i) => s + i.file.size, 0);
  const totalResult = done.reduce((s, i) => s + i.result!.blob.size, 0);

  return (
    <section className="tool-box" aria-label="Image compressor">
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
          <span>Quality: <strong>{quality}%</strong></span>
          <input
            type="range"
            min={10}
            max={100}
            step={1}
            value={quality}
            onChange={(e) => setQuality(Number(e.target.value))}
            aria-label="Compression quality"
          />
        </label>
        <label className="field">
          <span>Output format</span>
          <select value={format} onChange={(e) => setFormat(e.target.value as Format)}>
            <option value="original">Keep original format</option>
            <option value="image/webp">WebP (smallest)</option>
            <option value="image/jpeg">JPG</option>
          </select>
        </label>
      </div>

      {items.length > 0 && (
        <>
          <div className="summary" aria-live="polite">
            <span>{items.length} image{items.length === 1 ? '' : 's'}</span>
            {done.length > 0 && (
              <span>
                {formatBytes(totalOriginal)} → <strong>{formatBytes(totalResult)}</strong> (saved{' '}
                {savedPercent(totalOriginal, totalResult)}%)
              </span>
            )}
          </div>
          <div className="actions">
            <button type="button" className="btn btn-primary" disabled={done.length === 0} onClick={() => downloadAll('compressed-images.zip')}>
              {done.length > 1 ? 'Download all (ZIP)' : 'Download'}
            </button>
            <button type="button" className="btn" onClick={clear}>Clear all</button>
          </div>
          <ImageList
            items={items}
            onRemove={remove}
            stats={(it) => (
              <>
                <span>Original: <strong>{formatBytes(it.file.size)}</strong></span>
                <span>Compressed: <strong>{formatBytes(it.result!.blob.size)}</strong></span>
                <span className="badge">Saved {savedPercent(it.file.size, it.result!.blob.size)}%</span>
              </>
            )}
          />
        </>
      )}
    </section>
  );
}
