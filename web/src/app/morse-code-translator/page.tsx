import { MorseCode } from '@/components/MoreConverters';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('morse-code-translator');

export default function Page() {
  return (
    <ToolPage slug="morse-code-translator">
      <MorseCode />
    </ToolPage>
  );
}
