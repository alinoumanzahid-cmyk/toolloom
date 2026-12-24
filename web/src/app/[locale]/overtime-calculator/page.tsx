import { OvertimeCalculator } from '@/components/PayTools';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('overtime-calculator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="overtime-calculator" locale={locale}>
      <OvertimeCalculator />
    </ToolPage>
  );
}
