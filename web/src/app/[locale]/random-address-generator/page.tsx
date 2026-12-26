import { AddressGenerator } from '@/components/AddressGenerator';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('random-address-generator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="random-address-generator" locale={locale}>
      <AddressGenerator />
    </ToolPage>
  );
}
