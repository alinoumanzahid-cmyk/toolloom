import { AvifToJpg } from '@/components/image/AvifToJpg';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('avif-to-jpg');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="avif-to-jpg" locale={locale}>
      <AvifToJpg />
    </ToolPage>
  );
}
