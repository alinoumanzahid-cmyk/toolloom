import { TextBinary } from '@/components/TextConverters';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('text-to-binary');

export default function Page() {
  return (
    <ToolPage slug="text-to-binary">
      <TextBinary />
    </ToolPage>
  );
}
