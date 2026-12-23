import { StockAverageCalculator } from '@/components/StockAverageCalculator';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('stock-average-calculator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="stock-average-calculator" locale={locale}>
      <StockAverageCalculator />
    </ToolPage>
  );
}
