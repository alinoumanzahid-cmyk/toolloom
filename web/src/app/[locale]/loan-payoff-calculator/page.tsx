import { LoanPayoffCalculator } from '@/components/MoneyTools';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('loan-payoff-calculator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="loan-payoff-calculator" locale={locale}>
      <LoanPayoffCalculator />
    </ToolPage>
  );
}
