import { RemoveDuplicateLines } from '@/components/TextTools';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('remove-duplicate-lines');

export default function Page() {
  return (
    <ToolPage slug="remove-duplicate-lines">
      <RemoveDuplicateLines />
    </ToolPage>
  );
}
