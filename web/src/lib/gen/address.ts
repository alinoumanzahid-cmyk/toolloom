/**
 * Made-up addresses for testing forms. The town and postcode area follow each country's format; the street,
 * house number and name are random words, not taken from any address database. Phone numbers come only from
 * ranges set aside for fiction, so countries without one we could confirm (AU, DE, ES) get no phone.
 */
import { randomBelow } from '@/lib/dev/ids';
import { PLACE_DATA } from './address-places';

export const COUNTRIES = ['US', 'GB', 'CA', 'AU', 'DE', 'FR', 'ES'] as const;
export type Country = (typeof COUNTRIES)[number];
export type Place = { city: string; code: string; group: string; area: string; postcodes: string[] };

const parse = (data: string): Place[] => data.split('\n').flatMap((line) => {
  const [code, group, towns] = line.split('|');
  return towns.split(';').map((town) => {
    const [city, area, postcodes] = town.split(',');
    return { city, code, group, area, postcodes: postcodes.split(' ') };
  });
});

export const PLACES = Object.fromEntries(COUNTRIES.map((c) => [c, parse(PLACE_DATA[c])])) as Record<Country, Place[]>;

/** The region choice that means "any US state without a state sales tax". */
export const NO_SALES_TAX = 'no-sales-tax';
const NO_SALES_TAX_CODES = ['AK', 'DE', 'MT', 'NH', 'OR'];

export type Choice = { region?: string; city?: string };

/** The towns that fit a choice. An empty region or city means any. */
export function placesFor(country: Country, { region = '', city = '' }: Choice = {}): Place[] {
  return PLACES[country].filter((p) => (!region || (region === NO_SALES_TAX ? NO_SALES_TAX_CODES.includes(p.code) : p.group === region)) && (!city || p.city === city));
}

export const regionsOf = (country: Country): string[] => [...new Set(PLACES[country].map((p) => p.group))];

const words = (text: string) => text.split(',');
const STREETS: Record<Country, string[]> = {
  US: words('Maple Street,Cedar Avenue,Willow Drive,Birch Lane,Aspen Court,Juniper Road,Hawthorn Way,Magnolia Boulevard,Sycamore Place,Poplar Terrace'),
  GB: words('Willow Road,Orchard Close,Primrose Lane,Meadow Way,Bramble Court,Rowan Avenue,Larch Gardens,Foxglove Drive,Heather Crescent,Holly Street'),
  CA: words('Maple Street,Birch Avenue,Spruce Drive,Cedar Road,Aspen Crescent,Tamarack Way,Hemlock Lane,Alder Court'),
  AU: words('Wattle Street,Banksia Road,Jacaranda Avenue,Grevillea Drive,Boronia Court,Melaleuca Way,Waratah Crescent,Eucalyptus Place'),
  DE: words('Lindenweg,Ahornstraße,Birkenallee,Rosenweg,Eichenstraße,Wiesenweg,Buchenring,Fliederweg'),
  FR: words('rue des Lilas,rue des Érables,avenue des Tilleuls,rue des Acacias,chemin des Vignes,allée des Cerisiers,rue du Verger,impasse des Jonquilles'),
  ES: words('Calle del Olivo,Calle de los Almendros,Avenida de las Acacias,Calle del Romero,Paseo de los Tilos,Calle de las Camelias,Calle del Naranjo,Avenida del Laurel'),
};
const NAMES: Record<Country, [string[], string[]]> = {
  US: [words('Ava,Liam,Maya,Noah,Zoe,Ethan,Nora,Owen'), words('Miller,Carter,Brooks,Bennett,Foster,Reed,Hayes,Sanders')],
  GB: [words('Amelia,Oliver,Isla,George,Freya,Harry,Poppy,Arthur'), words('Smith,Taylor,Walker,Hughes,Wright,Turner,Parker,Ward')],
  CA: [words('Olivia,Lucas,Chloe,Jacob,Emma,Nathan,Léa,Félix'), words('Martin,Roy,Wilson,Tremblay,Campbell,Gagnon,Anderson,Côté')],
  AU: [words('Charlotte,Jack,Mia,William,Ruby,Thomas,Matilda,Leo'), words('Jones,Williams,Brown,Kelly,Ryan,King,White,Harris')],
  DE: [words('Mia,Ben,Emilia,Paul,Hannah,Jonas,Lina,Felix'), words('Müller,Schmidt,Fischer,Weber,Wagner,Becker,Hoffmann,Koch')],
  FR: [words('Jade,Louis,Alice,Gabriel,Lina,Jules,Camille,Hugo'), words('Bernard,Dubois,Moreau,Laurent,Simon,Michel,Garnier,Faure')],
  ES: [words('Lucía,Hugo,Sofía,Mateo,Paula,Daniel,Carla,Pablo'), words('García,López,Martín,Sánchez,Romero,Navarro,Torres,Ramos')],
};

export const MAX_ADDRESSES = 50;
export type Address = { firstName: string; lastName: string; street: string; city: string; region: string; postcode: string; country: Country; phone: string; email: string };
type Below = (n: number) => number;

/** The lines as they are written on an envelope in that country, without the country name. */
export function addressLines(a: Pick<Address, 'street' | 'city' | 'region' | 'postcode' | 'country'>): string[] {
  switch (a.country) {
    case 'US': case 'CA': return [a.street, `${a.city}, ${a.region} ${a.postcode}`];
    case 'AU': return [a.street, `${a.city} ${a.region} ${a.postcode}`];
    case 'GB': return [a.street, a.city, a.postcode];
    default: return [a.street, `${a.postcode} ${a.city}`];
  }
}

const digits = (below: Below, n: number) => Array.from({ length: n }, () => below(10)).join('');
const pick = <T>(below: Below, items: T[]): T => items[below(items.length)];
const plain = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

function postcode(country: Country, start: string, below: Below): string {
  const letter = (set: string) => set[below(set.length)];
  if (country === 'GB') return `${start} ${below(10)}${letter('ABDEFGHJLNPQRSTUWXYZ')}${letter('ABDEFGHJLNPQRSTUWXYZ')}`;
  if (country === 'CA') return `${start} ${below(10)}${letter('ABCEGHJKLMNPRSTVWXYZ')}${below(10)}`;
  return start;
}

function phone(country: Country, area: string, below: Below): string {
  if (country === 'US' || country === 'CA') return `(${area}) 555-01${digits(below, 2)}`;
  if (country === 'GB') return `07700 900${digits(below, 3)}`;
  if (country === 'FR') return `06 39 98 ${digits(below, 2)} ${digits(below, 2)}`;
  return '';
}

export function makeAddresses(country: Country, choice: Choice, count: number, below: Below = randomBelow): Address[] {
  const total = Math.min(MAX_ADDRESSES, Math.max(1, Math.floor(count) || 1));
  const places = placesFor(country, choice);
  return Array.from({ length: total }, () => {
    const { city, code, area, postcodes } = pick(below, places);
    const number = 1 + below(country === 'US' ? 9899 : 189);
    const streetName = pick(below, STREETS[country]);
    const street = country === 'DE' ? `${streetName} ${number}` : country === 'ES' ? `${streetName}, ${number}` : `${number} ${streetName}`;
    const first = pick(below, NAMES[country][0]);
    const last = pick(below, NAMES[country][1]);
    return { firstName: first, lastName: last, street, city, region: code, postcode: postcode(country, pick(below, postcodes), below), country, phone: phone(country, area, below), email: `${plain(first)}.${plain(last)}@example.com` };
  });
}
