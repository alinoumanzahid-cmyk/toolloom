import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { ToolCards } from '@/components/ToolCards';
import { CATEGORY_INTROS, navGroups } from '@/lib/nav';
import { SITE_NAME } from '@/lib/site';

type Props = { params: Promise<{ category: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => navGroups().map((g) => ({ category: g.category }));

const find = async (params: Props['params']) => {
  const { category } = await params;
  return navGroups().find((g) => g.category === category) ?? notFound();
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const g = await find(params);
  const title = `Free Online ${g.label}`;
  const description = `${CATEGORY_INTROS[g.category]} Free on ${SITE_NAME}, with no sign-up.`;
  return {
    title,
    description,
    alternates: { canonical: `/tools/${g.category}` },
    openGraph: { type: 'website', title, description, url: `/tools/${g.category}`, siteName: SITE_NAME, images: ['/opengraph-image'] },
  };
}

export default async function CategoryPage({ params }: Props) {
  const g = await find(params);
  return (
    <div className="container category-page">
      <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: g.label }]} />
      <h1>{g.label}</h1>
      <p className="lead">{CATEGORY_INTROS[g.category]}</p>
      <ToolCards tools={g.tools} />
    </div>
  );
}
