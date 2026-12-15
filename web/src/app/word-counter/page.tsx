import { WordCounter } from '@/components/WordCounter';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('word-counter');

export default function Page() {
  return (
    <ToolPage slug="word-counter">
      <WordCounter />
    </ToolPage>
  );
}
