'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useI18n } from '@/i18n/I18n';
import type { NavTool } from '@/lib/nav';

export function SiteSearch({ tools }: { tools: NavTool[] }) {
  const [q, setQ] = useState('');
  const router = useRouter();
  const { tr, href } = useI18n();
  const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const inName = (t: NavTool) => words.every((w) => `${t.name} ${t.alt ?? ''}`.toLowerCase().includes(w));
  const matches = words.length
    ? tools
        .filter((t) => words.every((w) => `${t.name} ${t.alt ?? ''} ${t.summary} ${t.category}`.toLowerCase().includes(w)))
        .sort((a, b) => Number(inName(b)) - Number(inName(a)))
        .slice(0, 8)
    : [];
  const go = (slug: string) => { setQ(''); router.push(href(`/${slug}`)); };
  return (
    <div role="search" className="site-search" onKeyDown={(e) => { if (e.key === 'Escape') setQ(''); if (e.key === 'Enter' && e.target instanceof HTMLInputElement && matches[0]) go(matches[0].slug); }}>
      <label htmlFor="tool-search" className="visually-hidden">{tr('search.label')}</label>
      <input id="tool-search" type="search" placeholder={tr('search.placeholder', { n: tools.length })} value={q} onChange={(e) => setQ(e.target.value)} autoComplete="off" />
      {words.length > 0 && (
        <div className="search-results" aria-live="polite">
          {matches.length === 0 ? (
            <p className="muted">{tr('search.none', { q })}</p>
          ) : (
            <ul>
              {matches.map((t) => (
                <li key={t.slug}><Link href={href(`/${t.slug}`)} onClick={() => setQ('')}>{t.name}</Link></li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
