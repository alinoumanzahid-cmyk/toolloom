import { DiceRoller } from '@/components/DiceRoller';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('dice-roller');

export default function Page() {
  return (
    <ToolPage slug="dice-roller">
      <DiceRoller />
    </ToolPage>
  );
}
