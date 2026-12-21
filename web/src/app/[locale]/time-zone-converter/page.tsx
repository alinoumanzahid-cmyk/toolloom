import { TimeZoneConverter } from '@/components/TimeZoneConverter';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('time-zone-converter');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="time-zone-converter" locale={locale}>
      <TimeZoneConverter />
    </ToolPage>
  );
}
