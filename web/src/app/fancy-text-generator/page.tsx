import { FancyText } from '@/components/MoreConverters';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('fancy-text-generator');

export default function Page() {
  return (
    <ToolPage slug="fancy-text-generator">
      <FancyText />
    </ToolPage>
  );
}
