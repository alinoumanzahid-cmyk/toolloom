import { PercentageCalculator } from '@/components/PercentageCalculator';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('percentage-calculator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="percentage-calculator" locale={locale}>
      <PercentageCalculator />
    </ToolPage>
  );
}
