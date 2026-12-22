import { FileSizeCalculator } from '@/components/FileSizeCalculator';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('file-size-calculator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="file-size-calculator" locale={locale}>
      <FileSizeCalculator />
    </ToolPage>
  );
}
