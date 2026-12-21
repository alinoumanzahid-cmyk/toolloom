import { NumberBase } from '@/components/MoreConverters';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('number-base-converter');

export default function Page() {
  return (
    <ToolPage slug="number-base-converter">
      <NumberBase />
    </ToolPage>
  );
}
