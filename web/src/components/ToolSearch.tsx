'use client';

import Link from 'next/link';
import { useState } from 'react';
import { CategoryIcon } from './CategoryIcon';
import { CATEGORY_LABELS, searchTools, type Tool } from '@/lib/tools';

export function ToolSearch() {
  const [q, setQ] = useState('');
  const results = searchTools(q);
  const groups = [...results.reduce((m, t) => m.set(t.category, [...(m.get(t.category) ?? []), t]), new Map<string, Tool[]>())];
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
      {q.trim() === '' ? (
        groups.map(([cat, tools]) => (
          <div key={cat} className="tool-group">
            <h3>{CATEGORY_LABELS[cat] ?? cat}</h3>
            <Grid tools={tools} />
          </div>
        ))
      ) : (
        <div aria-live="polite"><Grid tools={results} /></div>
      )}
      {results.length === 0 && <p className="muted">No tools match “{q}”. More tools are coming soon.</p>}
    </div>
  );
}

function Grid({ tools }: { tools: Tool[] }) {
  return (
    <ul className="card-grid">
      {tools.map((t) => (
        <li key={t.slug}>
          <Link href={`/${t.slug}`} className="card" data-cat={t.category}>
            <CategoryIcon category={t.category} />
            <span className="card-tag">{CATEGORY_LABELS[t.category] ?? t.category}</span>
            <strong>{t.name}</strong>
            <span className="muted">{t.summary}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
