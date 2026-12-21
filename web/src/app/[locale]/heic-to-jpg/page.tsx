import { HeicToJpg } from '@/components/image/HeicToJpg';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('heic-to-jpg');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="heic-to-jpg" locale={locale}>
      <HeicToJpg />
    </ToolPage>
  );
}
