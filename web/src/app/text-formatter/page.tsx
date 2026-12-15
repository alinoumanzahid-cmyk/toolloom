import { TextFormatter } from '@/components/TextFormatter';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('text-formatter');

export default function Page() {
  return (
    <ToolPage slug="text-formatter">
      <TextFormatter />
    </ToolPage>
  );
}
