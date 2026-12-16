import Link from 'next/link';
import { navTools } from '@/lib/nav';
import { SITE_NAME } from '@/lib/site';
import { Logo } from './Logo';
import { SiteSearch } from './SiteSearch';

const LINKS = [['PDF', '/tools/pdf'], ['Images', '/tools/images'], ['Calculators', '/tools/calculators'], ['Converters', '/tools/converters'], ['All tools', '/#all-tools']];

export function Header() {
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link href="/" className="logo">
          <Logo />
          <span>{SITE_NAME}</span>
        </Link>
        <SiteSearch tools={navTools()} />
        <nav aria-label="Main">
          <ul className="nav-list">
            {LINKS.map(([name, href]) => <li key={href}><Link href={href}>{name}</Link></li>)}
          </ul>
        </nav>
      </div>
    </header>
  );
}
