import { DateDifference } from '@/components/DateDifference';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('date-difference-calculator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="date-difference-calculator" locale={locale}>
      <DateDifference />
    </ToolPage>
  );
}
