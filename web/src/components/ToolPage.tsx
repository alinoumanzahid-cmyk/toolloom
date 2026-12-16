import Link from 'next/link';
import type { ReactNode } from 'react';
import { SITE_NAME, SITE_URL } from '@/lib/site';
import { CATEGORY_LABELS, getTool, relatedTools } from '@/lib/tools';
import { AdSlot } from './AdSlot';
import { Breadcrumbs } from './Breadcrumbs';
import { navGroups } from '@/lib/nav';

function jsonLd(data: unknown) {
  // "<" is escaped so the data can never close the script tag.
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

export function ToolPage({ slug, children }: { slug: string; children: ReactNode }) {
  const tool = getTool(slug);
  if (!tool) throw new Error(`Unknown tool: ${slug}`);
  const url = `${SITE_URL}/${tool.slug}`;
  const category = CATEGORY_LABELS[tool.category] ?? tool.category;
  const related = relatedTools(tool);
  // Start after the current tool and wrap round, so every tool in a long category gets linked from somewhere.
  const siblings = navGroups().find((g) => g.category === tool.category)?.tools ?? [];
  const at = siblings.findIndex((t) => t.slug === tool.slug);
  const more = [...siblings.slice(at + 1), ...siblings.slice(0, at)].slice(0, 8);

  const graph = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: tool.name,
      url,
      description: tool.description,
      applicationCategory: tool.category === 'images' ? 'MultimediaApplication' : 'UtilitiesApplication',
      operatingSystem: 'Any (web browser)',
      browserRequirements: 'Requires a modern browser with JavaScript',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: category, item: `${SITE_URL}/tools/${tool.category}` },
        { '@type': 'ListItem', position: 3, name: tool.name, item: url },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: tool.faq.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    },
  ];

  return (
    <div className="container tool-page">
      <div className="tool-main">
      <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: category, href: `/tools/${tool.category}` }, { name: tool.name }]} />
      <h1>{tool.name}</h1>
      <p className="lead">{tool.summary}</p>
      <p className="privacy-note">{tool.privacy ?? '🔒 Your files stay on your device. Nothing is uploaded.'}</p>

      {children}

      <AdSlot />

      <article className="content">
        <h2>How to use the {tool.name}</h2>
        <ol>{tool.howTo.map((s) => <li key={s}>{s}</li>)}</ol>

        <h2>Why use this tool</h2>
        <ul>{tool.benefits.map((s) => <li key={s}>{s}</li>)}</ul>

        <h2>Examples</h2>
        <ul>{tool.examples.map((s) => <li key={s}>{s}</li>)}</ul>

        <h2>Frequently asked questions</h2>
        {tool.faq.map((f) => (
          <details key={f.q}>
            <summary>{f.q}</summary>
            <p>{f.a}</p>
          </details>
        ))}

        {related.length > 0 && (
          <>
            <h2>Related tools</h2>
            <ul className="card-grid">
              {related.map((t) => (
                <li key={t.slug}>
                  <Link href={`/${t.slug}`} className="card" data-cat={t.category}>
                    <strong>{t.name}</strong>
                    <span className="muted">{t.summary}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </article>
      </div>
      {more.length > 0 && (
        <aside className="tool-aside" aria-labelledby="more-heading">
          <h2 id="more-heading">More {category.toLowerCase().replace('pdf', 'PDF')}</h2>
          <ul>{more.map((t) => <li key={t.slug}><Link href={`/${t.slug}`}>{t.name}</Link></li>)}</ul>
          <p><Link href={`/tools/${tool.category}`}>See all {siblings.length}</Link></p>
        </aside>
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(graph) }} />
      <span className="visually-hidden">{SITE_NAME}</span>
    </div>
  );
}
