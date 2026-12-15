'use client';

import { useRef, useState } from 'react';
import { ACCEPT_ATTR } from '@/lib/image/validate';

type DropzoneText = { title?: string; reading?: string; hint?: string; button?: string; accept?: string; label?: string; multiple?: boolean };

export function Dropzone({ onFiles, loading, text = {} }: { onFiles: (files: File[]) => void; loading: boolean; text?: DropzoneText }) {
  const { title = 'Drag and drop images here', reading = 'Reading images…', hint = 'JPG, PNG or WebP, up to 50 MB each', button = 'Choose images', accept = ACCEPT_ATTR, label = 'Choose images', multiple = true } = text;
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
      <p className="dropzone-title">{loading ? reading : title}</p>
      <p className="muted">{hint}</p>
      <button type="button" className="btn btn-primary" onClick={() => input.current?.click()}>
        {button}
      </button>
      <input
        ref={input}
        type="file"
        multiple={multiple}
        accept={accept}
        className="visually-hidden"
        aria-label={label}
        data-testid="file-input"
        onChange={(e) => {
          onFiles(Array.from(e.target.files ?? []));
          e.target.value = '';
        }}
      />
    </div>
  );
}
