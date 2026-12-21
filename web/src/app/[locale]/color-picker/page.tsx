import { ColorPicker } from '@/components/image/ColorPicker';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('color-picker');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="color-picker" locale={locale}>
      <ColorPicker />
    </ToolPage>
  );
}
