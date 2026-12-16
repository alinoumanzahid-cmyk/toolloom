import type { Metadata } from 'next';
import { CategorySidebar } from '@/components/CategorySidebar';
import Link from 'next/link';
import { CategoryIcon } from '@/components/CategoryIcon';
import { ToolCards } from '@/components/ToolCards';
import { CATEGORY_INTROS, navGroups, navTools } from '@/lib/nav';
import { SITE_NAME, SITE_TAGLINE } from '@/lib/site';

export const metadata: Metadata = {
  title: { absolute: `${SITE_NAME}: ${SITE_TAGLINE}` },
  description: 'Free online tools to compress, resize and convert images, count words, and calculate age, discounts, loans and percentages. They run in your browser, with no uploads and no sign-up.',
  alternates: { canonical: '/' },
};

// Our pick until there is visitor data to rank by.
const POPULAR = ['pdf-merger', 'image-compressor', 'qr-code-generator', 'loan-emi-calculator', 'mp4-to-gif', 'jpg-to-pdf', 'word-counter', 'percentage-calculator'];

export default function Home() {
  const groups = navGroups();
  const all = navTools();
  const popular = POPULAR.map((slug) => all.find((t) => t.slug === slug)).filter((t) => t !== undefined);
  return (
    <div className="home-layout">
      <CategorySidebar groups={groups} />
      <section className="hero">
        <p className="hero-kicker">&gt; runs in your browser</p>
        <h1>Free online tools that keep your files <em>private</em></h1>
        <p className="lead">Compress, resize and convert images, work with PDFs and text, format JSON and code, and work out ages, discounts, loans and currencies. Everything runs in your browser, nothing is uploaded and there is nothing to install.</p>
        <ul className="hero-points">
          <li>No uploads</li>
          <li>No sign-up</li>
          <li>Free</li>
        </ul>
      </section>
      <div className="home-tools">
        <section aria-labelledby="popular-heading">
          <h2 id="popular-heading">Popular tools</h2>
          <ToolCards tools={popular} />
        </section>
        <section id="all-tools" aria-labelledby="tools-heading">
          <h2 id="tools-heading">Browse by category</h2>
          <ul className="card-grid">
            {groups.map((g) => (
              <li key={g.category}>
                <Link href={`/tools/${g.category}`} className="card" data-cat={g.category}>
                  <CategoryIcon category={g.category} />
                  <strong>{g.label}</strong>
                  <span className="muted">{CATEGORY_INTROS[g.category]}</span>
                  <span className="card-tag">{g.tools.length} {g.tools.length === 1 ? 'tool' : 'tools'}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
