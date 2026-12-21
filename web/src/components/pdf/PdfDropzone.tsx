'use client';

import { useScreen } from '@/i18n/Screen';
import { Dropzone } from '../image/Dropzone';

export function PdfDropzone({ onFiles, loading, multiple }: { onFiles: (files: File[]) => void; loading: boolean; multiple: boolean }) {
  const { s } = useScreen();
  return (
    <Dropzone
      onFiles={onFiles}
      loading={loading}
      text={{
        title: multiple ? s('common.dropPdfs.title') : s('common.dropPdf.title'),
        reading: s('common.dropPdf.reading'),
        hint: s('common.dropPdf.hint'),
        button: multiple ? s('common.dropPdfs.button') : s('common.dropPdf.button'),
        accept: '.pdf,application/pdf',
        label: multiple ? s('common.dropPdfs.button') : s('common.dropPdf.button'),
        multiple,
      }}
    />
  );
}
