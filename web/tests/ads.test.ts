import { describe, it, expect } from 'vitest';
import { adsConfig, adsTxt } from '@/lib/ads';

describe('ads config', () => {
  it('is off with no variables', () => expect(adsConfig({}).enabled).toBe(false));
  it('is off if the switch is not "true"', () =>
    expect(adsConfig({ NEXT_PUBLIC_ADSENSE_CLIENT: 'ca-pub-1234567890123456' }).enabled).toBe(false));
  it('is off for a malformed client ID, even if switched on', () => {
    const c = adsConfig({ NEXT_PUBLIC_ADSENSE_CLIENT: 'banana', NEXT_PUBLIC_ADS_ENABLED: 'true' });
    expect(c.enabled).toBe(false);
    expect(c.client).toBeNull();
  });
  it('turns on with a valid client and the switch', () => {
    const c = adsConfig({ NEXT_PUBLIC_ADSENSE_CLIENT: 'ca-pub-1234567890123456', NEXT_PUBLIC_ADS_ENABLED: 'true', NEXT_PUBLIC_ADSENSE_SLOT_TOOL: '1234567890' });
    expect(c).toEqual({ enabled: true, client: 'ca-pub-1234567890123456', slot: '1234567890' });
  });
  it('ignores a malformed slot ID', () =>
    expect(adsConfig({ NEXT_PUBLIC_ADSENSE_SLOT_TOOL: 'x' }).slot).toBeNull());
  it('writes the ads.txt line', () =>
    expect(adsTxt('ca-pub-1234567890123456')).toBe('google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0\n'));
});
