import { SvgToPng } from '@/components/image/SvgToPng';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('svg-to-png');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="svg-to-png" locale={locale}>
      <SvgToPng />
    </ToolPage>
  );
}
