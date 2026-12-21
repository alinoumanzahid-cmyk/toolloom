import type { Metadata } from 'next';
import Link from 'next/link';
import { CategorySidebar } from '@/components/CategorySidebar';
import { CategoryIcon } from '@/components/CategoryIcon';
import { ToolCards } from '@/components/ToolCards';
import { asLocale, getUi, t } from '@/i18n';
import { localeHref } from '@/i18n/config';
import { alternates, type LocaleParams } from '@/i18n/seo';
import { categoryIntro, navGroups, navTools } from '@/lib/nav';
import { SITE_NAME } from '@/lib/site';

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = asLocale((await params).locale);
  const ui = getUi(locale);
  const title = `${SITE_NAME}: ${t(ui, 'site.tagline')}`;
  return { title: { absolute: title }, description: t(ui, 'home.description'), alternates: alternates('/', locale) };
}

// Our pick until there is visitor data to rank by.
const POPULAR = ['pdf-merger', 'image-compressor', 'qr-code-generator', 'loan-emi-calculator', 'mp4-to-gif', 'jpg-to-pdf', 'word-counter', 'percentage-calculator'];

export default async function Home({ params }: LocaleParams) {
  const locale = asLocale((await params).locale);
  const ui = getUi(locale);
  const groups = navGroups(locale);
  const all = navTools(locale);
  const popular = POPULAR.map((slug) => all.find((x) => x.slug === slug)).filter((x) => x !== undefined);
  // The headline marks one word with [[ ]] so it can be emphasised in any language.
  const [before, em, after] = t(ui, 'home.h1').split(/\[\[|\]\]/);
  return (
    <div className="home-layout">
      <CategorySidebar groups={groups} />
      <section className="hero">
        <p className="hero-kicker">{t(ui, 'home.kicker')}</p>
        <h1>{before}<em>{em}</em>{after}</h1>
        <p className="lead">{t(ui, 'home.lead')}</p>
        <ul className="hero-points">
          <li>{t(ui, 'home.point1')}</li>
          <li>{t(ui, 'home.point2')}</li>
          <li>{t(ui, 'home.point3')}</li>
        </ul>
      </section>
      <div className="home-tools">
        <section aria-labelledby="popular-heading">
          <h2 id="popular-heading">{t(ui, 'home.popular')}</h2>
          <ToolCards tools={popular} locale={locale} />
        </section>
        <section id="all-tools" aria-labelledby="tools-heading">
          <h2 id="tools-heading">{t(ui, 'home.browse')}</h2>
          <ul className="card-grid">
            {groups.map((g) => (
              <li key={g.category}>
                <Link href={localeHref(locale, `/tools/${g.category}`)} className="card" data-cat={g.category}>
                  <CategoryIcon category={g.category} />
                  <strong>{g.label}</strong>
                  <span className="muted">{categoryIntro(g.category, locale)}</span>
                  <span className="card-tag">{g.tools.length === 1 ? t(ui, 'home.count1') : t(ui, 'home.count', { n: g.tools.length })}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
