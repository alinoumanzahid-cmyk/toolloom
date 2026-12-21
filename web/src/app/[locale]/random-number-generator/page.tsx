import { RandomNumberGenerator } from '@/components/DevTools';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('random-number-generator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="random-number-generator" locale={locale}>
      <RandomNumberGenerator />
    </ToolPage>
  );
}
