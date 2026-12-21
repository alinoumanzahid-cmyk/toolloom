import { RoasCalculator } from '@/components/RoasCalculator';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('roas-calculator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="roas-calculator" locale={locale}>
      <RoasCalculator />
    </ToolPage>
  );
}
