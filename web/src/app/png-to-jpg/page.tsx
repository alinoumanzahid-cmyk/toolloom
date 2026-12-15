import { PngToJpg } from '@/components/image/ConverterPages';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('png-to-jpg');

export default function Page() {
  return (
    <ToolPage slug="png-to-jpg">
      <PngToJpg />
    </ToolPage>
  );
}
