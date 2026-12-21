'use client';

import { useState } from 'react';
import type { PDFDocument } from 'pdf-lib';
import { useScreen } from '@/i18n/Screen';
import { checkPdfFile, loadPdf, readFileBytes } from '@/lib/pdf/edit';

/** State for the tools that work on one PDF. */
export function usePdfFile() {
  const { s } = useScreen();
  const [file, setFile] = useState<File | null>(null);
  const [doc, setDoc] = useState<PDFDocument | null>(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const onFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    const problem = checkPdfFile(f);
    if (problem) { setMessage(problem); return; }
    setLoading(true);
    try {
      const d = await loadPdf(await readFileBytes(f), f.name);
      setDoc(d);
      setFile(f);
      setMessage(files.length > 1 ? s('common.pdf.onlyFirst') : '');
    } catch (e) {
      setMessage(e instanceof Error ? e.message : s('common.pdf.unreadable'));
    } finally {
      setLoading(false);
    }
  };
  const reset = () => { setFile(null); setDoc(null); setMessage(''); };
  return { file, doc, pages: doc?.getPageCount() ?? 0, message, setMessage, loading, onFiles, reset };
}
