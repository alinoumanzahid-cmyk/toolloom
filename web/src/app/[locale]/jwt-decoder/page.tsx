import { JwtDecoder } from '@/components/JwtDecoder';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('jwt-decoder');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="jwt-decoder" locale={locale}>
      <JwtDecoder />
    </ToolPage>
  );
}
