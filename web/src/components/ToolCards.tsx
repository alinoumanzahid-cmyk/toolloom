import Link from 'next/link';
import { localeHref, type Locale } from '@/i18n/config';
import type { NavTool } from '@/lib/nav';
import { CategoryIcon } from './CategoryIcon';

export function ToolCards({ tools, locale = 'en' }: { tools: NavTool[]; locale?: Locale }) {
  return (
    <ul className="card-grid">
      {tools.map((t) => (
        <li key={t.slug}>
          <Link href={localeHref(locale, `/${t.slug}`)} className="card" data-cat={t.category}>
            <CategoryIcon category={t.category} />
            <strong>{t.name}</strong>
            <span className="muted">{t.summary}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
