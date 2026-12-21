import { TimestampConverter } from '@/components/TimestampConverter';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('unix-timestamp-converter');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="unix-timestamp-converter" locale={locale}>
      <TimestampConverter />
    </ToolPage>
  );
}
