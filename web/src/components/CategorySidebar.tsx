'use client';

import Link from 'next/link';
import { useState } from 'react';
import { CategoryIcon } from './CategoryIcon';
import { useI18n } from '@/i18n/I18n';
import type { NavGroup } from '@/lib/nav';

/** Every tool, grouped by category. All links are in the page from the start; the categories only fold them away. */
export function CategorySidebar({ groups }: { groups: NavGroup[] }) {
  const { tr, href } = useI18n();
  const [open, setOpen] = useState(false); // only matters on small screens, where the list starts closed
  return (
    <nav className="sidebar" aria-labelledby="sidebar-heading">
      <h2 id="sidebar-heading" className="sidebar-title">{tr('sidebar.title')}</h2>
      <button type="button" className="btn sidebar-toggle" aria-expanded={open} aria-controls="sidebar-list" onClick={() => setOpen(!open)}>
        {tr('sidebar.toggle')} <span aria-hidden="true">{open ? '▴' : '▾'}</span>
      </button>
      <div id="sidebar-list" className={open ? 'sidebar-list is-open' : 'sidebar-list'}>
        {groups.map(({ category: cat, label, tools }) => (
          <details key={cat} className="sidebar-group">
            <summary>
              <CategoryIcon category={cat} />
              <span>{label}</span>
              <span className="sidebar-count">{tools.length}</span>
              <svg className="sidebar-chevron" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 5l7 7-7 7" />
              </svg>
            </summary>
            <ul>
              {tools.map((t) => (
                <li key={t.slug}><Link href={href(`/${t.slug}`)}>{t.name}</Link></li>
              ))}
            </ul>
          </details>
        ))}
      </div>
    </nav>
  );
}
