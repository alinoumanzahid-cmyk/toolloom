import { SlugGenerator } from '@/components/TextConverters';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('slug-generator');

export default function Page() {
  return (
    <ToolPage slug="slug-generator">
      <SlugGenerator />
    </ToolPage>
  );
}
