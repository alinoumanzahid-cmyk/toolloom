'use client';

import Link from 'next/link';
import { useState } from 'react';
import { CategoryIcon } from './CategoryIcon';
import { CATEGORY_LABELS, toolsByCategory } from '@/lib/tools';

const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name);
const label = (c: string) => CATEGORY_LABELS[c] ?? c;

/** Every tool, grouped by category. All links are in the page from the start; the categories only fold them away. */
export function CategorySidebar() {
  const [open, setOpen] = useState(false); // only matters on small screens, where the list starts closed
  const groups = toolsByCategory().sort(([a], [b]) => label(a).localeCompare(label(b)));
  return (
    <nav className="sidebar" aria-labelledby="sidebar-heading">
      <h2 id="sidebar-heading" className="sidebar-title">Tools by category</h2>
      <button type="button" className="btn sidebar-toggle" aria-expanded={open} aria-controls="sidebar-list" onClick={() => setOpen(!open)}>
        Browse tools by category <span aria-hidden="true">{open ? '▴' : '▾'}</span>
      </button>
      <div id="sidebar-list" className={open ? 'sidebar-list is-open' : 'sidebar-list'}>
        {groups.map(([cat, tools]) => (
          <details key={cat} className="sidebar-group">
            <summary>
              <CategoryIcon category={cat} />
              <span>{label(cat)}</span>
              <span className="sidebar-count">{tools.length}</span>
              <svg className="sidebar-chevron" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 5l7 7-7 7" />
              </svg>
            </summary>
            <ul>
              {[...tools].sort(byName).map((t) => (
                <li key={t.slug}><Link href={`/${t.slug}`}>{t.name}</Link></li>
              ))}
            </ul>
          </details>
        ))}
      </div>
    </nav>
  );
}
