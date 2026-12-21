import { SalaryCalculator } from '@/components/SalaryCalculator';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('salary-calculator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="salary-calculator" locale={locale}>
      <SalaryCalculator />
    </ToolPage>
  );
}
