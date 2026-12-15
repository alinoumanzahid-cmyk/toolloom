import { RemoveExtraSpaces } from '@/components/TextTools';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('remove-extra-spaces');

export default function Page() {
  return (
    <ToolPage slug="remove-extra-spaces">
      <RemoveExtraSpaces />
    </ToolPage>
  );
}
