import Link from 'next/link';
import { SITE_NAME } from '@/lib/site';
import { CATEGORY_LABELS, toolsByCategory } from '@/lib/tools';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <strong>{SITE_NAME}</strong>
          <p className="muted">Free tools that run on your device. Your files are never uploaded.</p>
        </div>
        {toolsByCategory().map(([cat, tools]) => (
          <nav key={cat} aria-label={CATEGORY_LABELS[cat] ?? cat}>
            <strong className="footer-head">{CATEGORY_LABELS[cat] ?? cat}</strong>
            <ul>
              {tools.map((t) => (
                <li key={t.slug}><Link href={`/${t.slug}`}>{t.name}</Link></li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="container footer-bottom">
        <nav aria-label="Company and legal">
          <ul className="legal-links">
            <li><Link href="/about">About</Link></li>
            <li><Link href="/contact">Contact</Link></li>
            <li><Link href="/privacy">Privacy Policy</Link></li>
            <li><Link href="/terms">Terms</Link></li>
            <li><Link href="/open-source">Open source</Link></li>
          </ul>
        </nav>
        <small>© {new Date().getFullYear()} {SITE_NAME}</small>
      </div>
    </footer>
  );
}
