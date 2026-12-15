import { UnitConverter } from '@/components/UnitConverter';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('unit-converter');

export default function Page() {
  return (
    <ToolPage slug="unit-converter">
      <UnitConverter />
    </ToolPage>
  );
}
