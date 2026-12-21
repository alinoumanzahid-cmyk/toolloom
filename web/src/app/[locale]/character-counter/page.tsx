import { CharacterCounter } from '@/components/CharacterCounter';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('character-counter');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="character-counter" locale={locale}>
      <CharacterCounter />
    </ToolPage>
  );
}
