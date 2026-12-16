import Link from 'next/link';
import type { NavTool } from '@/lib/nav';
import { CategoryIcon } from './CategoryIcon';

export function ToolCards({ tools }: { tools: NavTool[] }) {
  return (
    <ul className="card-grid">
      {tools.map((t) => (
        <li key={t.slug}>
          <Link href={`/${t.slug}`} className="card" data-cat={t.category}>
            <CategoryIcon category={t.category} />
            <strong>{t.name}</strong>
            <span className="muted">{t.summary}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
