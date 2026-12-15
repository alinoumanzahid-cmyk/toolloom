import { RandomNumberGenerator } from '@/components/DevTools';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('random-number-generator');

export default function Page() {
  return (
    <ToolPage slug="random-number-generator">
      <RandomNumberGenerator />
    </ToolPage>
  );
}
