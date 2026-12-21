import { RoiCalculator } from '@/components/RoiCalculator';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('roi-calculator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="roi-calculator" locale={locale}>
      <RoiCalculator />
    </ToolPage>
  );
}
