import { FancyText } from '@/components/MoreConverters';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('fancy-text-generator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="fancy-text-generator" locale={locale}>
      <FancyText />
    </ToolPage>
  );
}
