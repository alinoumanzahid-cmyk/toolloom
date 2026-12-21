import { NumberToWords } from '@/components/TextConverters';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('number-to-words');

export default function Page() {
  return (
    <ToolPage slug="number-to-words">
      <NumberToWords />
    </ToolPage>
  );
}
