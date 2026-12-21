import { CagrCalculator } from '@/components/MathCalculators';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('cagr-calculator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="cagr-calculator" locale={locale}>
      <CagrCalculator />
    </ToolPage>
  );
}
