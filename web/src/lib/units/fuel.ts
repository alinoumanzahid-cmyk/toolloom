import { round2 } from '@/lib/finance/money';

export type DistanceUnit = 'km' | 'mi';
export type EfficiencyUnit = 'l100' | 'mpgus' | 'mpguk' | 'kml';
export type PriceUnit = 'l' | 'usgal' | 'ukgal';

const KM_PER_MILE = 1.609344;
const LITRES: Record<PriceUnit, number> = { l: 1, usgal: 3.785411784, ukgal: 4.54609 };
const MPG_US = (100 * 3.785411784) / KM_PER_MILE;
const MPG_UK = (100 * 4.54609) / KM_PER_MILE;

export type FuelInput = { distance: number; distanceUnit: DistanceUnit; efficiency: number; efficiencyUnit: EfficiencyUnit; price: number; priceUnit: PriceUnit };
export type FuelResult = { litres: number; cost: number; costPerDistance: number };

/** Distance and efficiency must be above zero. */
export function fuelTrip(i: FuelInput): FuelResult {
  const l100 = { l100: i.efficiency, mpgus: MPG_US / i.efficiency, mpguk: MPG_UK / i.efficiency, kml: 100 / i.efficiency }[i.efficiencyUnit];
  const km = i.distance * (i.distanceUnit === 'mi' ? KM_PER_MILE : 1);
  const litres = (km * l100) / 100;
  const cost = litres * (i.price / LITRES[i.priceUnit]);
  return { litres: round2(litres), cost: round2(cost), costPerDistance: round2(cost / i.distance) };
}
