import { describe, expect, it } from 'vitest';
import { gaId, parseConsent } from '../src/lib/analytics';

describe('analytics config', () => {
  it('accepts a valid measurement ID', () => {
    expect(gaId('G-WGFXC0C27T')).toBe('G-WGFXC0C27T');
    expect(gaId('  G-ABCDEF1234 ')).toBe('G-ABCDEF1234');
  });
  it('is off when missing or malformed', () => {
    expect(gaId(undefined)).toBeNull();
    expect(gaId('')).toBeNull();
    expect(gaId('UA-12345-1')).toBeNull();
    expect(gaId('G-x"><script>')).toBeNull();
  });
  it('only trusts the two stored consent values', () => {
    expect(parseConsent('granted')).toBe('granted');
    expect(parseConsent('denied')).toBe('denied');
    expect(parseConsent('yes')).toBeNull();
    expect(parseConsent(null)).toBeNull();
  });
});
