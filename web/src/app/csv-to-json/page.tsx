import { CsvToJson } from '@/components/DataConverters';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('csv-to-json');

export default function Page() {
  return (
    <ToolPage slug="csv-to-json">
      <CsvToJson />
    </ToolPage>
  );
}
