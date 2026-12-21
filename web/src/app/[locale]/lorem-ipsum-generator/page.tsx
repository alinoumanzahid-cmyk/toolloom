import { LoremIpsumGenerator } from '@/components/TextTools';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('lorem-ipsum-generator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="lorem-ipsum-generator" locale={locale}>
      <LoremIpsumGenerator />
    </ToolPage>
  );
}
