import { SalaryToHourlyCalculator } from '@/components/PayTools';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('salary-to-hourly-calculator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="salary-to-hourly-calculator" locale={locale}>
      <SalaryToHourlyCalculator />
    </ToolPage>
  );
}
