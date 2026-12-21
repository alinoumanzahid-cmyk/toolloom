import { RoasBreakEvenCalculator } from '@/components/SellerCalcs';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('roas-break-even-calculator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="roas-break-even-calculator" locale={locale}>
      <RoasBreakEvenCalculator />
    </ToolPage>
  );
}
