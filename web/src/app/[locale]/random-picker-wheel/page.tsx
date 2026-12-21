import { PickerWheel } from '@/components/PickerWheel';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('random-picker-wheel');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="random-picker-wheel" locale={locale}>
      <PickerWheel />
    </ToolPage>
  );
}
