import { MortgageCalculator } from '@/components/MortgageCalculator';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('mortgage-calculator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="mortgage-calculator" locale={locale}>
      <MortgageCalculator />
    </ToolPage>
  );
}
