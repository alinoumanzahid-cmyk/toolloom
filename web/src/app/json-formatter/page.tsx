import { JsonFormatter } from '@/components/DevTools';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('json-formatter');

export default function Page() {
  return (
    <ToolPage slug="json-formatter">
      <JsonFormatter />
    </ToolPage>
  );
}
