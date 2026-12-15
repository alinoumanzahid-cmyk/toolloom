'use client';

import type { ReactNode } from 'react';
import { download } from '@/lib/image/codec';
import type { Item } from './useImageBatch';

export function ImageList({
  items,
  onRemove,
  stats,
}: {
  items: Item[];
  onRemove: (id: string) => void;
  stats: (item: Item) => ReactNode;
}) {
  return (
    <ul className="image-list" aria-label="Your images">
      {items.map((it) => (
        <li key={it.id} className="image-card" data-testid="image-card">
          <div className="image-card-head">
            <strong className="filename" title={it.file.name}>
              {it.file.name}
            </strong>
            <button type="button" className="btn btn-quiet" onClick={() => onRemove(it.id)} aria-label={`Remove ${it.file.name}`}>
              Remove
            </button>
          </div>
          <div className="previews">
            <figure>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={it.originalUrl} alt={`Original ${it.file.name}`} />
              <figcaption>Original</figcaption>
            </figure>
            <figure>
              {it.result ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={it.result.url} alt={`Result for ${it.file.name}`} />
              ) : (
                <div className="placeholder">{it.status === 'error' ? 'Failed' : 'Working…'}</div>
              )}
              <figcaption>Result</figcaption>
            </figure>
          </div>
          {it.status === 'error' ? (
            <p className="error" role="alert">{it.error}</p>
          ) : (
            <div className="stats">{it.result ? stats(it) : <span className="muted">Processing…</span>}</div>
          )}
          {it.result?.note && <p className="muted note">{it.result.note}</p>}
          {it.result && (
            <button type="button" className="btn" onClick={() => download(it.result!.blob, it.result!.name)}>
              Download
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}
