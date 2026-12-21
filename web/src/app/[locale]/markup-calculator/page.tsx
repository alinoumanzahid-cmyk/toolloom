import { MarkupCalculator } from '@/components/MathCalculators';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('markup-calculator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="markup-calculator" locale={locale}>
      <MarkupCalculator />
    </ToolPage>
  );
}
