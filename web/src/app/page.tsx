import type { Metadata } from 'next';
import { ToolSearch } from '@/components/ToolSearch';
import { SITE_NAME, SITE_TAGLINE } from '@/lib/site';

export const metadata: Metadata = {
  title: { absolute: `${SITE_NAME}: ${SITE_TAGLINE}` },
  description: 'Compress and resize images online for free. Private tools that work in your browser, with no uploads and no sign-up.',
  alternates: { canonical: '/' },
};

export default function Home() {
  return (
    <div className="container">
      <section className="hero">
        <h1>Free online tools that keep your files private</h1>
        <p className="lead">Compress and resize images right in your browser. Nothing is uploaded, and there is nothing to install.</p>
      </section>
      <section aria-labelledby="tools-heading">
        <h2 id="tools-heading">All tools</h2>
        <ToolSearch />
      </section>
    </div>
  );
}
