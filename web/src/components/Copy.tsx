'use client';

import { useState } from 'react';
import { useScreen } from '@/i18n/Screen';

/** A small copy button used by the text and colour tools. */
export function CopyButton({ value, label, primary = false }: { value: string; label?: string; primary?: boolean }) {
  const { s } = useScreen();
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(value); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { setCopied(false); }
  };
  return <button type="button" className={`btn${primary ? ' btn-primary' : ''}`} onClick={copy} disabled={!value}>{copied ? s('common.copied') : label ?? s('common.copy')}</button>;
}
