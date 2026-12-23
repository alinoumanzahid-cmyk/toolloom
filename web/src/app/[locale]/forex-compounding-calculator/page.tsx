import { GrowthTools } from '@/components/GrowthTools';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('forex-compounding-calculator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="forex-compounding-calculator" locale={locale}>
      <GrowthTools variant="forex" />
    </ToolPage>
  );
}
