import { HomeDebtTools } from '@/components/HomeDebtTools';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('real-estate-calculator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="real-estate-calculator" locale={locale}>
      <HomeDebtTools variant="property" />
    </ToolPage>
  );
}
