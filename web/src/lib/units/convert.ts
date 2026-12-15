// Factors are the size of one unit in the category's base unit (metre, kilogram,
// litre, square metre, metre per second, second). All use exact international definitions.
export type UnitDef = { id: string; label: string; factor: number };
export type Category = { id: string; label: string; units: UnitDef[] };

const u = (id: string, label: string, factor: number): UnitDef => ({ id, label, factor });

export const CATEGORIES: Category[] = [
  { id: 'length', label: 'Length', units: [u('mm', 'Millimetres (mm)', 0.001), u('cm', 'Centimetres (cm)', 0.01), u('m', 'Metres (m)', 1), u('km', 'Kilometres (km)', 1000), u('in', 'Inches (in)', 0.0254), u('ft', 'Feet (ft)', 0.3048), u('yd', 'Yards (yd)', 0.9144), u('mi', 'Miles (mi)', 1609.344), u('nmi', 'Nautical miles (nmi)', 1852)] },
  { id: 'mass', label: 'Weight and mass', units: [u('mg', 'Milligrams (mg)', 1e-6), u('g', 'Grams (g)', 0.001), u('kg', 'Kilograms (kg)', 1), u('t', 'Tonnes (t)', 1000), u('oz', 'Ounces (oz)', 0.028349523125), u('lb', 'Pounds (lb)', 0.45359237), u('st', 'Stone (st)', 6.35029318)] },
  { id: 'temperature', label: 'Temperature', units: [u('C', 'Celsius (°C)', 1), u('F', 'Fahrenheit (°F)', 1), u('K', 'Kelvin (K)', 1)] },
  { id: 'volume', label: 'Volume', units: [u('ml', 'Millilitres (ml)', 0.001), u('l', 'Litres (l)', 1), u('m3', 'Cubic metres (m³)', 1000), u('tsp', 'Teaspoons, US (tsp)', 0.00492892159375), u('tbsp', 'Tablespoons, US (tbsp)', 0.01478676478125), u('floz', 'Fluid ounces, US', 0.0295735295625), u('cup', 'Cups, US', 0.2365882365), u('pt', 'Pints, US', 0.473176473), u('qt', 'Quarts, US', 0.946352946), u('gal', 'Gallons, US', 3.785411784), u('ukfloz', 'Fluid ounces, UK', 0.0284130625), u('ukpt', 'Pints, UK', 0.56826125), u('ukgal', 'Gallons, UK', 4.54609)] },
  { id: 'area', label: 'Area', units: [u('cm2', 'Square centimetres (cm²)', 0.0001), u('m2', 'Square metres (m²)', 1), u('km2', 'Square kilometres (km²)', 1e6), u('ha', 'Hectares (ha)', 10000), u('in2', 'Square inches (in²)', 0.00064516), u('ft2', 'Square feet (ft²)', 0.09290304), u('yd2', 'Square yards (yd²)', 0.83612736), u('ac', 'Acres (ac)', 4046.8564224), u('mi2', 'Square miles (mi²)', 2589988.110336)] },
  { id: 'speed', label: 'Speed', units: [u('ms', 'Metres per second (m/s)', 1), u('kmh', 'Kilometres per hour (km/h)', 1000 / 3600), u('mph', 'Miles per hour (mph)', 0.44704), u('kn', 'Knots (kn)', 1852 / 3600), u('fts', 'Feet per second (ft/s)', 0.3048)] },
  { id: 'time', label: 'Time', units: [u('ms', 'Milliseconds (ms)', 0.001), u('s', 'Seconds (s)', 1), u('min', 'Minutes (min)', 60), u('h', 'Hours (h)', 3600), u('d', 'Days (d)', 86400), u('wk', 'Weeks (wk)', 604800)] },
];

/** Round to 10 significant digits to hide floating point noise. */
export const sig10 = (n: number): number => Number(n.toPrecision(10));

function toCelsius(v: number, from: string): number {
  return from === 'C' ? v : from === 'F' ? ((v - 32) * 5) / 9 : v - 273.15;
}

export function convertUnit(category: string, value: number, from: string, to: string): number {
  if (category === 'temperature') {
    const c = toCelsius(value, from);
    return sig10(to === 'C' ? c : to === 'F' ? (c * 9) / 5 + 32 : c + 273.15);
  }
  const cat = CATEGORIES.find((x) => x.id === category);
  const a = cat?.units.find((x) => x.id === from);
  const b = cat?.units.find((x) => x.id === to);
  if (!a || !b) throw new Error(`Unknown unit: ${category} ${from} ${to}`);
  return sig10((value * a.factor) / b.factor);
}

export function formatNumber(n: number): string {
  if (n === 0) return '0';
  const abs = Math.abs(n);
  if (abs >= 1e15 || abs < 1e-6) return n.toExponential(6).replace(/\.?0+e/, 'e');
  return n.toLocaleString('en-US', { maximumFractionDigits: 10 });
}
