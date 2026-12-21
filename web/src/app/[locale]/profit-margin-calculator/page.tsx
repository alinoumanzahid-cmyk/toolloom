import { ProfitCalculator } from '@/components/ProfitCalculator';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('profit-margin-calculator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="profit-margin-calculator" locale={locale}>
      <ProfitCalculator />
    </ToolPage>
  );
}
