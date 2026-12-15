import { describe, it, expect } from 'vitest';
import { roi } from '@/lib/finance/roi';
import { fuelTrip } from '@/lib/units/fuel';
import { STORAGE_UNITS, convertStorage, filesFit } from '@/lib/units/storage';

describe('roi', () => {
  it('annualized of a 1 year hold equals roi', () => expect(roi(200, 250, 1).annualized).toBe(roi(200, 250, 1).roi));
  it('no years gives no annualized figure', () => expect(roi(200, 250, null).annualized).toBeNull());
  it('total loss is -100%', () => expect(roi(100, 0, 2)).toEqual({ profit: -100, roi: -100, annualized: -100 }));
});

describe('fuel', () => {
  it('mpg and l/100km agree', () => {
    const a = fuelTrip({ distance: 100, distanceUnit: 'km', efficiency: 8, efficiencyUnit: 'l100', price: 1, priceUnit: 'l' });
    const mpg = 235.2145833 / 8;
    const b = fuelTrip({ distance: 100, distanceUnit: 'km', efficiency: mpg, efficiencyUnit: 'mpgus', price: 1, priceUnit: 'l' });
    expect(b.litres).toBeCloseTo(a.litres, 1);
  });
  it('km per litre and l/100km agree', () => {
    const a = fuelTrip({ distance: 50, distanceUnit: 'km', efficiency: 10, efficiencyUnit: 'kml', price: 2, priceUnit: 'l' });
    const b = fuelTrip({ distance: 50, distanceUnit: 'km', efficiency: 10, efficiencyUnit: 'l100', price: 2, priceUnit: 'l' });
    expect(a).toEqual(b);
  });
});

describe('storage', () => {
  it('round trip for every pair', () => {
    for (const a of STORAGE_UNITS) for (const b of STORAGE_UNITS) {
      expect(convertStorage(convertStorage(7, a.id, b.id), b.id, a.id)).toBeCloseTo(7, 6);
    }
  });
  it('rejects unknown units', () => expect(() => convertStorage(1, 'XB', 'GB')).toThrow());
  it('a file bigger than the drive fits zero times', () => expect(filesFit(1, 'MB', 2, 'MB')).toBe(0));
});
