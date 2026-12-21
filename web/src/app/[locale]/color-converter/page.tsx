import { ColorConverter } from '@/components/ColorConverter';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('color-converter');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="color-converter" locale={locale}>
      <ColorConverter />
    </ToolPage>
  );
}
