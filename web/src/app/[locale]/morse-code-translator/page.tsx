import { MorseCode } from '@/components/MoreConverters';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('morse-code-translator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="morse-code-translator" locale={locale}>
      <MorseCode />
    </ToolPage>
  );
}
