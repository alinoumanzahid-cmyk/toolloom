import { TimeAndAHalfCalculator } from '@/components/PayTools';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('time-and-a-half-calculator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="time-and-a-half-calculator" locale={locale}>
      <TimeAndAHalfCalculator />
    </ToolPage>
  );
}
