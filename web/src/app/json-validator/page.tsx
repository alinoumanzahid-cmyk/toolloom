import { JsonValidator } from '@/components/DevTools';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('json-validator');

export default function Page() {
  return (
    <ToolPage slug="json-validator">
      <JsonValidator />
    </ToolPage>
  );
}
