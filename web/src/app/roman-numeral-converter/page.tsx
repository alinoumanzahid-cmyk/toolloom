import { RomanNumerals } from '@/components/TextConverters';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('roman-numeral-converter');

export default function Page() {
  return (
    <ToolPage slug="roman-numeral-converter">
      <RomanNumerals />
    </ToolPage>
  );
}
