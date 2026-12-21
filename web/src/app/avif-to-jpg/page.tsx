import { AvifToJpg } from '@/components/image/AvifToJpg';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('avif-to-jpg');

export default function Page() {
  return (
    <ToolPage slug="avif-to-jpg">
      <AvifToJpg />
    </ToolPage>
  );
}
