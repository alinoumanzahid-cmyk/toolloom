import { Stopwatch } from '@/components/ClockTools';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('stopwatch');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="stopwatch" locale={locale}>
      <Stopwatch />
    </ToolPage>
  );
}
