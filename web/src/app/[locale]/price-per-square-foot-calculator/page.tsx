import { PricePerAreaCalculator } from '@/components/MoneyTools';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('price-per-square-foot-calculator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="price-per-square-foot-calculator" locale={locale}>
      <PricePerAreaCalculator />
    </ToolPage>
  );
}
