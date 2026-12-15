import { CountdownCalculator } from '@/components/CountdownCalculator';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('countdown-calculator');

export default function Page() {
  return (
    <ToolPage slug="countdown-calculator">
      <CountdownCalculator />
    </ToolPage>
  );
}
