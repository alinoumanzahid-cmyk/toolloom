'use client';

import { useScreen } from '@/i18n/Screen';
import { Dropzone } from '../image/Dropzone';

export function VideoDropzone({ onFiles, loading, kind, accept, limitMb = 800 }: { onFiles: (files: File[]) => void; loading: boolean; kind: string; accept: string; limitMb?: number }) {
  const { s } = useScreen();
  // a page that takes any video (kind "video") uses the plain wording instead of "a video video"
  const any = kind === 'video';
  return (
    <Dropzone
      onFiles={onFiles}
      loading={loading}
      text={{
        title: any ? s('video.titleAny') : s('video.title', { kind }),
        reading: s('video.reading'),
        hint: any ? s('video.hintAny', { limit: limitMb }) : s('video.hint', { kind, limit: limitMb }),
        button: any ? s('video.buttonAny') : s('video.button', { kind }),
        accept,
        label: any ? s('video.labelAny') : s('video.label', { kind }),
        multiple: false,
      }}
    />
  );
}
