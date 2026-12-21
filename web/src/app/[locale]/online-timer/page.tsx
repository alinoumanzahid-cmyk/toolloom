import { OnlineTimer } from '@/components/ClockTools';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('online-timer');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="online-timer" locale={locale}>
      <OnlineTimer />
    </ToolPage>
  );
}
