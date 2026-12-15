import { LoremIpsumGenerator } from '@/components/TextTools';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('lorem-ipsum-generator');

export default function Page() {
  return (
    <ToolPage slug="lorem-ipsum-generator">
      <LoremIpsumGenerator />
    </ToolPage>
  );
}
