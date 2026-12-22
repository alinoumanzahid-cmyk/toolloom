import { HomeDebtTools } from '@/components/HomeDebtTools';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('rent-calculator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="rent-calculator" locale={locale}>
      <HomeDebtTools variant="rent" />
    </ToolPage>
  );
}
