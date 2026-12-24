import { CashBackCalculator } from '@/components/MoneyTools';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('cash-back-calculator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="cash-back-calculator" locale={locale}>
      <CashBackCalculator />
    </ToolPage>
  );
}
