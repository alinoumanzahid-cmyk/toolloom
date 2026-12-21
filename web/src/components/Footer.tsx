import Link from 'next/link';
import { PrivacySettingsButton } from '@/components/Analytics';
import { getUi, t } from '@/i18n';
import { localeHref, type Locale } from '@/i18n/config';
import { navGroups } from '@/lib/nav';
import { SITE_NAME } from '@/lib/site';

export function Footer({ locale }: { locale: Locale }) {
  const ui = getUi(locale);
  // About, contact and the legal pages exist in English only, so they are always linked without a language prefix.
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <strong>{SITE_NAME}</strong>
          <p className="muted">{t(ui, 'footer.tagline')}</p>
        </div>
        <nav aria-label={t(ui, 'footer.categories')}>
          <strong className="footer-head">{t(ui, 'footer.categories')}</strong>
          <ul className="footer-cats">
            {navGroups(locale).map((g) => <li key={g.category}><Link href={localeHref(locale, `/tools/${g.category}`)}>{g.label}</Link></li>)}
          </ul>
        </nav>
        <nav aria-label={t(ui, 'footer.company')}>
          <strong className="footer-head">{t(ui, 'footer.company')}</strong>
          <ul>
            <li><Link href="/about" lang="en">{t(ui, 'footer.about')}</Link></li>
            <li><Link href="/contact" lang="en">{t(ui, 'footer.contact')}</Link></li>
            <li><Link href="/privacy" lang="en">{t(ui, 'footer.privacy')}</Link></li>
            <li><Link href="/terms" lang="en">{t(ui, 'footer.terms')}</Link></li>
            <li><Link href="/open-source" lang="en">{t(ui, 'footer.openSource')}</Link></li>
          </ul>
        </nav>
      </div>
      <div className="container footer-bottom">
        <small>© {new Date().getFullYear()} {SITE_NAME}</small>
        <PrivacySettingsButton />
      </div>
    </footer>
  );
}
