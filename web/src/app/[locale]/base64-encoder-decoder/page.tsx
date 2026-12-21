import { Base64Tool } from '@/components/DevTools';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('base64-encoder-decoder');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="base64-encoder-decoder" locale={locale}>
      <Base64Tool />
    </ToolPage>
  );
}
