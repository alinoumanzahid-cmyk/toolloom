import Link from 'next/link';
import { SITE_NAME } from '@/lib/site';
import { publishedTools } from '@/lib/tools';

export function Header() {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="logo" aria-label={`${SITE_NAME} home`}>
          <span className="logo-mark" aria-hidden="true">U</span>
          <span>{SITE_NAME}</span>
        </Link>
        <nav aria-label="Main">
          <ul className="nav-list">
            {publishedTools().map((t) => (
              <li key={t.slug}>
                <Link href={`/${t.slug}`}>{t.name}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
