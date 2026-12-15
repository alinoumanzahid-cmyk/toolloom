import Link from 'next/link';
import { SITE_NAME } from '@/lib/site';

export function Header() {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="logo" aria-label={`${SITE_NAME} home`}>
          <span className="logo-mark" aria-hidden="true">T</span>
          <span>{SITE_NAME}</span>
        </Link>
        <nav aria-label="Main">
          <ul className="nav-list">
            <li><Link href="/#all-tools">All tools</Link></li>
            <li><Link href="/about">About</Link></li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
