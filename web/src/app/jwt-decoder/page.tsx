import { JwtDecoder } from '@/components/JwtDecoder';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('jwt-decoder');

export default function Page() {
  return (
    <ToolPage slug="jwt-decoder">
      <JwtDecoder />
    </ToolPage>
  );
}
