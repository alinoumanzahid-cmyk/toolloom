'use client';

import type { ReactNode } from 'react';
import { useScreen } from '@/i18n/Screen';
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
  const { s } = useScreen();
  return (
    <ul className="image-list" aria-label={s('common.images.list')}>
      {items.map((it) => (
        <li key={it.id} className="image-card" data-testid="image-card">
          <div className="image-card-head">
            <strong className="filename" title={it.file.name}>
              {it.file.name}
            </strong>
            <button type="button" className="btn btn-quiet" onClick={() => onRemove(it.id)} aria-label={s('common.images.removeNamed', { name: it.file.name })}>
              {s('common.remove')}
            </button>
          </div>
          <div className="previews">
            <figure>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={it.originalUrl} alt={s('common.images.originalNamed', { name: it.file.name })} />
              <figcaption>{s('common.images.original')}</figcaption>
            </figure>
            <figure>
              {it.result ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={it.result.url} alt={s('common.images.resultNamed', { name: it.file.name })} />
              ) : (
                <div className="placeholder">{it.status === 'error' ? s('common.images.failed') : s('common.images.working')}</div>
              )}
              <figcaption>{s('common.images.result')}</figcaption>
            </figure>
          </div>
          {it.status === 'error' ? (
            <p className="error" role="alert">{it.error}</p>
          ) : (
            <div className="stats">{it.result ? stats(it) : <span className="muted">{s('common.images.processing')}</span>}</div>
          )}
          {it.result?.note && <p className="muted note">{it.result.note}</p>}
          {it.result && (
            <button type="button" className="btn" onClick={() => download(it.result!.blob, it.result!.name)}>
              {s('common.download')}
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}
