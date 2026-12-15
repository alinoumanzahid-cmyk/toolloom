'use client';

import { useRef, useState } from 'react';
import { ACCEPT_ATTR } from '@/lib/image/validate';

export function Dropzone({ onFiles, loading }: { onFiles: (files: File[]) => void; loading: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);

  return (
    <div
      className={`dropzone${over ? ' dropzone-over' : ''}`}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        onFiles(Array.from(e.dataTransfer.files));
      }}
    >
      <p className="dropzone-title">{loading ? 'Reading images…' : 'Drag and drop images here'}</p>
      <p className="muted">JPG, PNG or WebP, up to 50 MB each</p>
      <button type="button" className="btn btn-primary" onClick={() => input.current?.click()}>
        Choose images
      </button>
      <input
        ref={input}
        type="file"
        multiple
        accept={ACCEPT_ATTR}
        className="visually-hidden"
        aria-label="Choose images"
        data-testid="file-input"
        onChange={(e) => {
          onFiles(Array.from(e.target.files ?? []));
          e.target.value = '';
        }}
      />
    </div>
  );
}
