import { TipCalculator } from '@/components/TipCalculator';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('tip-calculator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="tip-calculator" locale={locale}>
      <TipCalculator />
    </ToolPage>
  );
}
