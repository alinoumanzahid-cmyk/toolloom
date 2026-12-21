import { DiscountCalculator } from '@/components/DiscountCalculator';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('discount-calculator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="discount-calculator" locale={locale}>
      <DiscountCalculator />
    </ToolPage>
  );
}
