import { HashGenerator } from '@/components/HashGenerator';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('hash-generator');

export default function Page() {
  return (
    <ToolPage slug="hash-generator">
      <HashGenerator />
    </ToolPage>
  );
}
