import { TextReverser } from '@/components/TextTools';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('text-reverser');

export default function Page() {
  return (
    <ToolPage slug="text-reverser">
      <TextReverser />
    </ToolPage>
  );
}
