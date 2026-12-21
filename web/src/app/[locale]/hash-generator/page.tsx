import { HashGenerator } from '@/components/HashGenerator';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('hash-generator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="hash-generator" locale={locale}>
      <HashGenerator />
    </ToolPage>
  );
}
