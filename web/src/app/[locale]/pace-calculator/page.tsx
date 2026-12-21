import { PaceCalculator } from '@/components/MathCalculators';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('pace-calculator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="pace-calculator" locale={locale}>
      <PaceCalculator />
    </ToolPage>
  );
}
