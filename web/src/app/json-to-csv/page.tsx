import { JsonToCsv } from '@/components/DataConverters';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('json-to-csv');

export default function Page() {
  return (
    <ToolPage slug="json-to-csv">
      <JsonToCsv />
    </ToolPage>
  );
}
