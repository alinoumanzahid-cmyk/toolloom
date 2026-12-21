import { CompoundCalculator } from '@/components/CompoundCalculator';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('compound-interest-calculator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="compound-interest-calculator" locale={locale}>
      <CompoundCalculator />
    </ToolPage>
  );
}
