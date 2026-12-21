import { GpaCalculator } from '@/components/GpaCalculator';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('gpa-calculator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="gpa-calculator" locale={locale}>
      <GpaCalculator />
    </ToolPage>
  );
}
