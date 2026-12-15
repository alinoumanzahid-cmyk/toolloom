import { UuidGenerator } from '@/components/DevTools';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('uuid-generator');

export default function Page() {
  return (
    <ToolPage slug="uuid-generator">
      <UuidGenerator />
    </ToolPage>
  );
}
