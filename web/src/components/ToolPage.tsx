import Link from 'next/link';
import type { ReactNode } from 'react';
import { asLocale, getUi, localizeTool, t } from '@/i18n';
import { ScreenProvider } from '@/i18n/Screen';
import { DEFAULT_LOCALE, localeHref } from '@/i18n/config';
import { isScreenTool, loadHelp, loadScreen } from '@/i18n/screens';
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

export async function ToolPage({ slug, locale: rawLocale = 'en', children }: { slug: string; locale?: string; children: ReactNode }) {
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
  // Tools whose screen and help text are translated show them in the visitor's language; the rest stay English with a note.
  const full = translated && isScreenTool(slug);
  const help = full ? await loadHelp(locale, slug) : null;
  const screen = isScreenTool(slug) ? await loadScreen(locale, slug) : null;
  const text = help ?? english;
  const bodyLang = full ? locale : 'en';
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
      inLanguage: bodyLang,
      mainEntity: text.faq.map((f) => ({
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
      {translated && !full && <p className="muted lang-note">{t(ui, 'tool.englishNote')}</p>}

      <div lang={bodyLang} dir={bodyLang === 'en' ? 'ltr' : undefined} className="tool-body">
        {screen ? <ScreenProvider locale={locale} strings={screen}>{children}</ScreenProvider> : children}
      </div>

      <AdSlot />

      <article className="content">
        <div lang={bodyLang} dir={bodyLang === 'en' ? 'ltr' : undefined}>
        <h2>{full ? t(ui, 'tool.howTo', { name: tool.name }) : `How to use the ${english.name}`}</h2>
        <ol>{text.howTo.map((s) => <li key={s}>{s}</li>)}</ol>

        <h2>{full ? t(ui, 'tool.why') : 'Why use this tool'}</h2>
        <ul>{text.benefits.map((s) => <li key={s}>{s}</li>)}</ul>

        <h2>{full ? t(ui, 'tool.examples') : 'Examples'}</h2>
        <ul>{text.examples.map((s) => <li key={s}>{s}</li>)}</ul>

        {text.sections?.map((section) => (
          <section key={section.heading}>
            <h2>{section.heading}</h2>
            {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            {section.table && <div className="table-wrap info-table"><table>
              <thead><tr>{section.table[0].map((cell) => <th key={cell} scope="col">{cell}</th>)}</tr></thead>
              <tbody>{section.table.slice(1).map((row) => <tr key={row[0]}><th scope="row">{row[0]}</th>{row.slice(1).map((cell, i) => <td key={i}>{cell}</td>)}</tr>)}</tbody>
            </table></div>}
          </section>
        ))}

        <h2>{full ? t(ui, 'tool.faq') : 'Frequently asked questions'}</h2>
        {text.faq.map((f) => (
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
