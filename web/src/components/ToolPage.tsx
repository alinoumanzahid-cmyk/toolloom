import Link from 'next/link';
import type { ReactNode } from 'react';
import { asLocale, getUi, localizeTool, t } from '@/i18n';
import { DEFAULT_LOCALE, localeHref } from '@/i18n/config';
import { categoryLabel } from '@/lib/nav';
import { SITE_NAME, SITE_URL } from '@/lib/site';
import { getTool, relatedTools } from '@/lib/tools';
import { AdSlot } from './AdSlot';
import { Breadcrumbs } from './Breadcrumbs';
import { navGroups } from '@/lib/nav';

function jsonLd(data: unknown) {
  // "<" is escaped so the data can never close the script tag.
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

export function ToolPage({ slug, locale: rawLocale = 'en', children }: { slug: string; locale?: string; children: ReactNode }) {
  const locale = asLocale(rawLocale);
  const ui = getUi(locale);
  const english = getTool(slug);
  if (!english) throw new Error(`Unknown tool: ${slug}`);
  const tool = localizeTool(english, locale);
  const href = (path: string) => localeHref(locale, path);
  const url = `${SITE_URL}${href(`/${tool.slug}`)}`;
  const category = categoryLabel(tool.category, locale);
  const related = relatedTools(english).map((x) => localizeTool(x, locale));
  const translated = locale !== DEFAULT_LOCALE;
  // Start after the current tool and wrap round, so every tool in a long category gets linked from somewhere.
  const siblings = navGroups(locale).find((g) => g.category === tool.category)?.tools ?? [];
  const at = siblings.findIndex((t) => t.slug === tool.slug);
  const more = [...siblings.slice(at + 1), ...siblings.slice(0, at)].slice(0, 8);

  const graph = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: tool.name,
      inLanguage: locale,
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
        { '@type': 'ListItem', position: 1, name: t(ui, 'crumb.home'), item: `${SITE_URL}${href('/')}` },
        { '@type': 'ListItem', position: 2, name: category, item: `${SITE_URL}${href(`/tools/${tool.category}`)}` },
        { '@type': 'ListItem', position: 3, name: tool.name, item: url },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      inLanguage: 'en',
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
      <Breadcrumbs label={t(ui, 'crumb.label')} items={[{ name: t(ui, 'crumb.home'), href: href('/') }, { name: category, href: href(`/tools/${tool.category}`) }, { name: tool.name }]} />
      <h1>{tool.name}</h1>
      <p className="lead">{tool.summary}</p>
      <p className="privacy-note">{tool.privacy ?? '🔒 Your files stay on your device. Nothing is uploaded.'}</p>
      {translated && <p className="muted lang-note">{t(ui, 'tool.englishNote')}</p>}

      <div lang="en" dir="ltr" className="tool-body">{children}</div>

      <AdSlot />

      <article className="content">
        <div lang="en" dir="ltr">
        <h2>How to use the {english.name}</h2>
        <ol>{english.howTo.map((s) => <li key={s}>{s}</li>)}</ol>

        <h2>Why use this tool</h2>
        <ul>{english.benefits.map((s) => <li key={s}>{s}</li>)}</ul>

        <h2>Examples</h2>
        <ul>{english.examples.map((s) => <li key={s}>{s}</li>)}</ul>

        <h2>Frequently asked questions</h2>
        {english.faq.map((f) => (
          <details key={f.q}>
            <summary>{f.q}</summary>
            <p>{f.a}</p>
          </details>
        ))}
        </div>

        {related.length > 0 && (
          <>
            <h2>{t(ui, 'tool.related')}</h2>
            <ul className="card-grid">
              {related.map((r) => (
                <li key={r.slug}>
                  <Link href={href(`/${r.slug}`)} className="card" data-cat={r.category}>
                    <strong>{r.name}</strong>
                    <span className="muted">{r.summary}</span>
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
          <h2 id="more-heading">{t(ui, 'tool.more', { category })}</h2>
          <ul>{more.map((m) => <li key={m.slug}><Link href={href(`/${m.slug}`)}>{m.name}</Link></li>)}</ul>
          <p><Link href={href(`/tools/${tool.category}`)}>{t(ui, 'tool.seeAll', { n: siblings.length })}</Link></p>
        </aside>
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(graph) }} />
      <span className="visually-hidden">{SITE_NAME}</span>
    </div>
  );
}
