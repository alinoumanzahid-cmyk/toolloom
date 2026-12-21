import { DiceRoller } from '@/components/DiceRoller';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('dice-roller');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="dice-roller" locale={locale}>
      <DiceRoller />
    </ToolPage>
  );
}
