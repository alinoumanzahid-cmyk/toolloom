import { CharacterCounter } from '@/components/CharacterCounter';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('character-counter');

export default function Page() {
  return (
    <ToolPage slug="character-counter">
      <CharacterCounter />
    </ToolPage>
  );
}
