import { StorageCalculator } from '@/components/StorageCalculator';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('storage-calculator');

export default function Page() {
  return (
    <ToolPage slug="storage-calculator">
      <StorageCalculator />
    </ToolPage>
  );
}
