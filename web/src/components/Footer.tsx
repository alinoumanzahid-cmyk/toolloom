import Link from 'next/link';
import { PrivacySettingsButton } from '@/components/Analytics';
import { navGroups } from '@/lib/nav';
import { SITE_NAME } from '@/lib/site';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <strong>{SITE_NAME}</strong>
          <p className="muted">Free tools that run on your device. Your files are never uploaded.</p>
        </div>
        <nav aria-label="Categories">
          <strong className="footer-head">Categories</strong>
          <ul className="footer-cats">
            {navGroups().map((g) => <li key={g.category}><Link href={`/tools/${g.category}`}>{g.label}</Link></li>)}
          </ul>
        </nav>
        <nav aria-label="Company and legal">
          <strong className="footer-head">Company</strong>
          <ul>
            <li><Link href="/about">About</Link></li>
            <li><Link href="/contact">Contact</Link></li>
            <li><Link href="/privacy">Privacy Policy</Link></li>
            <li><Link href="/terms">Terms</Link></li>
            <li><Link href="/open-source">Open source</Link></li>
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
