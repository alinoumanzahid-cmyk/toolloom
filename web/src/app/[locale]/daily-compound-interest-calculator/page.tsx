import { DailyGrowthCalculator } from '@/components/DailyGrowthCalculator';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('daily-compound-interest-calculator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="daily-compound-interest-calculator" locale={locale}>
      <DailyGrowthCalculator />
    </ToolPage>
  );
}
