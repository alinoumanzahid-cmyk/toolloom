import { HeicToJpg } from '@/components/image/HeicToJpg';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('heic-to-jpg');

export default function Page() {
  return (
    <ToolPage slug="heic-to-jpg">
      <HeicToJpg />
    </ToolPage>
  );
}
