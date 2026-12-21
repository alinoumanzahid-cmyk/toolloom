import { LoanCalculator } from '@/components/LoanCalculator';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('loan-emi-calculator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="loan-emi-calculator" locale={locale}>
      <LoanCalculator />
    </ToolPage>
  );
}
