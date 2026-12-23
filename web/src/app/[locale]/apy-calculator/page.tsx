import { DepositGrowthCalculator } from '@/components/DepositGrowthCalculator';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('apy-calculator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="apy-calculator" locale={locale}>
      <DepositGrowthCalculator variant="apy" />
    </ToolPage>
  );
}
