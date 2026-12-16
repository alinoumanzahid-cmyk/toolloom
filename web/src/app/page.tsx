import type { Metadata } from 'next';
import { CategorySidebar } from '@/components/CategorySidebar';
import { ToolSearch } from '@/components/ToolSearch';
import { SITE_NAME, SITE_TAGLINE } from '@/lib/site';

export const metadata: Metadata = {
  title: { absolute: `${SITE_NAME}: ${SITE_TAGLINE}` },
  description: 'Free online tools to compress, resize and convert images, count words, and calculate age, discounts, loans and percentages. They run in your browser, with no uploads and no sign-up.',
  alternates: { canonical: '/' },
};

export default function Home() {
  return (
    <div className="container">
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
      <div className="home-layout">
        <CategorySidebar />
        <section id="all-tools" aria-labelledby="tools-heading">
          <h2 id="tools-heading">All tools</h2>
          <ToolSearch />
        </section>
      </div>
    </div>
  );
}
