import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { COUNTRIES, PLACES, addressLines, makeAddresses, type Address } from '@/lib/gen/address';

const { cases } = JSON.parse(readFileSync(fileURLToPath(new URL('../../tools-spec/vectors/random-address-generator.json', import.meta.url)), 'utf8')) as { cases: { name: string; input: Address; expected: { lines: string[] } }[] };

describe('shared vectors: random-address-generator', () => {
  for (const c of cases) it(c.name, () => expect(addressLines(c.input)).toEqual(c.expected.lines));
});

describe('random addresses', () => {
  const postcodes = { US: /^\d{5}$/, GB: /^[A-Z]{1,2}\d{1,2} \d[A-Z]{2}$/, CA: /^[A-Z]\d[A-Z] \d[A-Z]\d$/, AU: /^\d{4}$/, DE: /^\d{5}$/, FR: /^\d{5}$/, ES: /^\d{5}$/ };
  const phones = { US: /^\(\d{3}\) 555-01\d\d$/, GB: /^07700 900\d{3}$/, CA: /^\(\d{3}\) 555-01\d\d$/, AU: /^$/, DE: /^$/, FR: /^06 39 98 \d\d \d\d$/, ES: /^$/ };
  it('keeps each country to its postcode and fictional phone formats', () => {
    for (const country of COUNTRIES) for (const a of makeAddresses(country, null, 50)) {
      expect(a.postcode).toMatch(postcodes[country]);
      expect(a.phone).toMatch(phones[country]);
      expect(a.email).toMatch(/^[a-z]+\.[a-z]+@example\.com$/);
    }
  });
  it('uses the chosen city and limits the count', () => {
    expect(makeAddresses('US', 5, 3).map((a) => a.city)).toEqual(Array(3).fill(PLACES.US[5][0]));
    expect(makeAddresses('DE', null, 500)).toHaveLength(50);
    expect(makeAddresses('DE', null, 0)).toHaveLength(1);
  });
});
