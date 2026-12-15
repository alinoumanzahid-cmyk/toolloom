'use client';

import { Dropzone } from '../image/Dropzone';

export function PdfDropzone({ onFiles, loading, multiple }: { onFiles: (files: File[]) => void; loading: boolean; multiple: boolean }) {
  return (
    <Dropzone
      onFiles={onFiles}
      loading={loading}
      text={{
        title: multiple ? 'Drag and drop PDF files here' : 'Drag and drop a PDF here',
        reading: 'Reading PDF…',
        hint: 'PDF files up to 50 MB each',
        button: multiple ? 'Choose PDF files' : 'Choose a PDF',
        accept: '.pdf,application/pdf',
        label: multiple ? 'Choose PDF files' : 'Choose a PDF',
        multiple,
      }}
    />
  );
}
