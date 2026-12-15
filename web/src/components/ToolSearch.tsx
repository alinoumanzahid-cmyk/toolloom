'use client';

import Link from 'next/link';
import { useState } from 'react';
import { CATEGORY_LABELS, searchTools } from '@/lib/tools';

export function ToolSearch() {
  const [q, setQ] = useState('');
  const results = searchTools(q);
  return (
    <div className="search">
      <label htmlFor="tool-search" className="visually-hidden">Search tools</label>
      <input
        id="tool-search"
        type="search"
        placeholder="Search tools, e.g. resize"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        autoComplete="off"
      />
      <ul className="card-grid" aria-live="polite">
        {results.map((t) => (
          <li key={t.slug}>
            <Link href={`/${t.slug}`} className="card">
              <span className="card-tag">{CATEGORY_LABELS[t.category] ?? t.category}</span>
              <strong>{t.name}</strong>
              <span className="muted">{t.summary}</span>
            </Link>
          </li>
        ))}
      </ul>
      {results.length === 0 && <p className="muted">No tools match “{q}”. More tools are coming soon.</p>}
    </div>
  );
}
