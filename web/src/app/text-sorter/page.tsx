import { TextSorter } from '@/components/TextTools';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('text-sorter');

export default function Page() {
  return (
    <ToolPage slug="text-sorter">
      <TextSorter />
    </ToolPage>
  );
}
