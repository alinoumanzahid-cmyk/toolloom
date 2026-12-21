import { BmiCalculator } from '@/components/BmiCalculator';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('bmi-calculator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="bmi-calculator" locale={locale}>
      <BmiCalculator />
    </ToolPage>
  );
}
