import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { ToolCards } from '@/components/ToolCards';
import { asLocale, getUi, t } from '@/i18n';
import { localeHref } from '@/i18n/config';
import about from '@/i18n/category-about.json';
import { alternates } from '@/i18n/seo';
import { categoryIntro, navGroups } from '@/lib/nav';
import { categorySections } from '@/lib/category-sections';
import { SITE_NAME } from '@/lib/site';

type Props = { params: Promise<{ locale: string; category: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => navGroups().map((g) => ({ category: g.category }));

const find = async (params: Props['params']) => {
  const { locale: raw, category } = await params;
  const locale = asLocale(raw);
  return { locale, g: navGroups(locale).find((x) => x.category === category) ?? notFound() };
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, g } = await find(params);
  const ui = getUi(locale);
  const title = t(ui, 'category.title', { label: g.label });
  const description = t(ui, 'category.description', { intro: categoryIntro(g.category, locale) });
  const alt = alternates(`/tools/${g.category}`, locale);
  return {
    title,
    description,
    alternates: alt,
    openGraph: { type: 'website', title, description, url: alt.canonical, siteName: SITE_NAME, images: ['/opengraph-image'] },
  };
}

export default async function CategoryPage({ params }: Props) {
  const { locale, g } = await find(params);
  const ui = getUi(locale);
  const sections = categorySections(g, locale);
  return (
    <div className="container category-page">
      <Breadcrumbs label={t(ui, 'crumb.label')} items={[{ name: t(ui, 'crumb.home'), href: localeHref(locale, '/') }, { name: g.label }]} />
      <h1>{g.label}</h1>
      <p className="lead">{categoryIntro(g.category, locale)}</p>
      {sections.length > 1 && (
        <nav aria-label={g.label}>
          <ul className="category-jump-links">
            {sections.map(section => <li key={section.id}><a href={`#${section.id}`}>{section.label}</a></li>)}
          </ul>
        </nav>
      )}
      {sections.map(section => (
        <section className="category-section" key={section.id} aria-labelledby={section.id}>
          <h2 id={section.id}>{section.label}</h2>
          <ToolCards tools={section.tools} locale={locale} />
        </section>
      ))}
      <p className="category-about">{(about[locale] as Record<string, string>)[g.category]}</p>
    </div>
  );
}
