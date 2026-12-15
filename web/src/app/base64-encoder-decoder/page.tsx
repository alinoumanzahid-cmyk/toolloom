import { Base64Tool } from '@/components/DevTools';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('base64-encoder-decoder');

export default function Page() {
  return (
    <ToolPage slug="base64-encoder-decoder">
      <Base64Tool />
    </ToolPage>
  );
}
