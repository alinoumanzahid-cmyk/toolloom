'use client';

import { Dropzone } from '../image/Dropzone';

export function VideoDropzone({ onFiles, loading, kind, accept }: { onFiles: (files: File[]) => void; loading: boolean; kind: string; accept: string }) {
  return (
    <Dropzone
      onFiles={onFiles}
      loading={loading}
      text={{
        title: `Drag and drop a ${kind} video here`,
        reading: 'Reading video…',
        hint: `${kind} files up to 800 MB. Nothing is uploaded.`,
        button: `Choose a ${kind} video`,
        accept,
        label: `Choose a ${kind} video`,
        multiple: false,
      }}
    />
  );
}
