import { describe, expect, it } from 'vitest';
import { REGION_PATHS, currencyOf, regionFromCountry } from '@/lib/region';

describe('region', () => {
  it('maps countries to regions', () => {
    expect(regionFromCountry('GB')).toBe('gb');
    expect(regionFromCountry('PT')).toBe('eu');
    expect(regionFromCountry('BG')).toBe('eu');
    expect(regionFromCountry('PK')).toBe('other');
    expect(regionFromCountry(null)).toBe('other');
  });
  it('gives each region its currency, none for other', () => {
    expect(currencyOf('ie')).toBe('EUR');
    expect(currencyOf('ca')).toBe('CAD');
    expect(currencyOf('other')).toBeNull();
    expect(REGION_PATHS).toHaveLength(10);
  });
});
