'use client';

import { useState } from 'react';

/** A small copy button used by the text and colour tools. */
export function CopyButton({ value, label = 'Copy', primary = false }: { value: string; label?: string; primary?: boolean }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(value); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { setCopied(false); }
  };
  return <button type="button" className={`btn${primary ? ' btn-primary' : ''}`} onClick={copy} disabled={!value}>{copied ? 'Copied' : label}</button>;
}
