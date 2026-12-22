import { HomeDebtTools } from '@/components/HomeDebtTools';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('debt-consolidation-calculator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="debt-consolidation-calculator" locale={locale}>
      <HomeDebtTools variant="debt" />
    </ToolPage>
  );
}
