'use client';

import { useScreen } from '@/i18n/Screen';
import { Dropzone } from '../image/Dropzone';

export function VideoDropzone({ onFiles, loading, kind, accept, limitMb = 800 }: { onFiles: (files: File[]) => void; loading: boolean; kind: string; accept: string; limitMb?: number }) {
  const { s } = useScreen();
  return (
    <Dropzone
      onFiles={onFiles}
      loading={loading}
      text={{
        title: s('video.title', { kind }),
        reading: s('video.reading'),
        hint: s('video.hint', { kind, limit: limitMb }),
        button: s('video.button', { kind }),
        accept,
        label: s('video.label', { kind }),
        multiple: false,
      }}
    />
  );
}
