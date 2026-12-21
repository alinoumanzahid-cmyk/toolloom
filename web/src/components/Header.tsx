import Link from 'next/link';
import { getUi, t } from '@/i18n';
import { localeHref, type Locale } from '@/i18n/config';
import { navTools } from '@/lib/nav';
import { SITE_NAME } from '@/lib/site';
import { LanguageSwitcher } from './LanguageSwitcher';
import { Logo } from './Logo';
import { SiteSearch } from './SiteSearch';

const LINKS = [['nav.pdf', '/tools/pdf'], ['nav.images', '/tools/images'], ['nav.calculators', '/tools/calculators'], ['nav.converters', '/tools/converters'], ['nav.all', '/#all-tools']];

export function Header({ locale }: { locale: Locale }) {
  const ui = getUi(locale);
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link href={localeHref(locale, '/')} className="logo">
          <Logo />
          <span>{SITE_NAME}</span>
        </Link>
        <SiteSearch tools={navTools(locale)} />
        <nav aria-label={t(ui, 'nav.label')}>
          <ul className="nav-list">
            {LINKS.map(([key, href]) => <li key={href}><Link href={localeHref(locale, href)}>{t(ui, key)}</Link></li>)}
          </ul>
        </nav>
        <LanguageSwitcher />
      </div>
    </header>
  );
}
