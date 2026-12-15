'use client';

import { Dropzone } from '../image/Dropzone';

export function VideoDropzone({ onFiles, loading, kind, accept, limitMb = 800 }: { onFiles: (files: File[]) => void; loading: boolean; kind: string; accept: string; limitMb?: number }) {
  return (
    <Dropzone
      onFiles={onFiles}
      loading={loading}
      text={{
        title: `Drag and drop a ${kind} video here`,
        reading: 'Reading video…',
        hint: `${kind} files up to ${limitMb} MB. Nothing is uploaded.`,
        button: `Choose a ${kind} video`,
        accept,
        label: `Choose a ${kind} video`,
        multiple: false,
      }}
    />
  );
}
