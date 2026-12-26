/**
 * Made-up addresses for testing forms. The town and postcode area follow each country's format; the street,
 * house number and name are random words, not taken from any address database. Phone numbers come only from
 * ranges set aside for fiction, so countries without one we could confirm (AU, DE, ES) get no phone.
 */
import { randomBelow } from '@/lib/dev/ids';

export const COUNTRIES = ['US', 'GB', 'CA', 'AU', 'DE', 'FR', 'ES'] as const;
export type Country = (typeof COUNTRIES)[number];
/** [town, state or province code, postcode (or its first part), phone area code] */
type Place = [string, string, string, string?];

const list = (text: string): Place[] => text.split(';').map((p) => p.split(',') as Place);

export const PLACES: Record<Country, Place[]> = {
  US: list('Anchorage,AK,99501,907;Birmingham,AL,35203,205;Little Rock,AR,72201,501;Phoenix,AZ,85004,602;Los Angeles,CA,90012,213;San Francisco,CA,94103,415;Denver,CO,80202,303;Hartford,CT,06103,860;Washington,DC,20001,202;Wilmington,DE,19801,302;Miami,FL,33130,305;Orlando,FL,32801,407;Atlanta,GA,30303,404;Honolulu,HI,96813,808;Des Moines,IA,50309,515;Boise,ID,83702,208;Chicago,IL,60601,312;Indianapolis,IN,46204,317;Wichita,KS,67202,316;Louisville,KY,40202,502;New Orleans,LA,70112,504;Boston,MA,02108,617;Baltimore,MD,21202,410;Portland,ME,04101,207;Detroit,MI,48226,313;Minneapolis,MN,55401,612;Kansas City,MO,64106,816;Jackson,MS,39201,601;Billings,MT,59101,406;Charlotte,NC,28202,704;Fargo,ND,58102,701;Omaha,NE,68102,402;Manchester,NH,03101,603;Newark,NJ,07102,973;Albuquerque,NM,87102,505;Las Vegas,NV,89101,702;New York,NY,10001,212;Columbus,OH,43215,614;Oklahoma City,OK,73102,405;Portland,OR,97205,503;Philadelphia,PA,19103,215;Providence,RI,02903,401;Charleston,SC,29401,843;Sioux Falls,SD,57104,605;Nashville,TN,37203,615;Austin,TX,78701,512;Dallas,TX,75201,214;Houston,TX,77002,713;Salt Lake City,UT,84111,801;Richmond,VA,23219,804;Burlington,VT,05401,802;Seattle,WA,98101,206;Milwaukee,WI,53202,414;Charleston,WV,25301,304;Cheyenne,WY,82001,307'),
  GB: list('London,,SE1;London,,E1;Manchester,,M1;Birmingham,,B1;Leeds,,LS1;Glasgow,,G1;Liverpool,,L1;Bristol,,BS1;Sheffield,,S1;Edinburgh,,EH1;Cardiff,,CF10;Belfast,,BT1;Newcastle upon Tyne,,NE1;Nottingham,,NG1'),
  CA: list('Toronto,ON,M5V,416;Ottawa,ON,K1P,613;Montreal,QC,H2X,514;Vancouver,BC,V6B,604;Calgary,AB,T2P,403;Edmonton,AB,T5J,780;Winnipeg,MB,R3C,204;Halifax,NS,B3J,902'),
  AU: list('Sydney,NSW,2000;Melbourne,VIC,3000;Brisbane,QLD,4000;Perth,WA,6000;Adelaide,SA,5000;Hobart,TAS,7000;Darwin,NT,0800;Canberra,ACT,2601'),
  DE: list('Berlin,,10115;Hamburg,,20095;München,,80331;Köln,,50667;Frankfurt am Main,,60311;Stuttgart,,70173;Düsseldorf,,40213;Leipzig,,04109'),
  FR: list('Paris,,75001;Lyon,,69001;Marseille,,13001;Toulouse,,31000;Nice,,06000;Nantes,,44000;Bordeaux,,33000;Lille,,59000'),
  ES: list('Madrid,,28013;Barcelona,,08002;Valencia,,46002;Sevilla,,41001;Zaragoza,,50001;Málaga,,29001'),
};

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
export type Address = { name: string; street: string; city: string; region: string; postcode: string; country: Country; phone: string; email: string };
type Below = (n: number) => number;

export const placeLabel = ([city, region, post]: Place, country: Country) => [city, region].filter(Boolean).join(', ') + (country === 'GB' && city === 'London' ? ` (${post})` : '');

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

function phone(country: Country, area: string | undefined, below: Below): string {
  if (country === 'US' || country === 'CA') return `(${area}) 555-01${digits(below, 2)}`;
  if (country === 'GB') return `07700 900${digits(below, 3)}`;
  if (country === 'FR') return `06 39 98 ${digits(below, 2)} ${digits(below, 2)}`;
  return '';
}

export function makeAddresses(country: Country, place: number | null, count: number, below: Below = randomBelow): Address[] {
  const total = Math.min(MAX_ADDRESSES, Math.max(1, Math.floor(count) || 1));
  return Array.from({ length: total }, () => {
    const [city, region, post, area] = place === null ? pick(below, PLACES[country]) : PLACES[country][place];
    const number = 1 + below(country === 'US' ? 9899 : 189);
    const streetName = pick(below, STREETS[country]);
    const street = country === 'DE' ? `${streetName} ${number}` : country === 'ES' ? `${streetName}, ${number}` : `${number} ${streetName}`;
    const first = pick(below, NAMES[country][0]);
    const last = pick(below, NAMES[country][1]);
    return { name: `${first} ${last}`, street, city, region, postcode: postcode(country, post, below), country, phone: phone(country, area, below), email: `${plain(first)}.${plain(last)}@example.com` };
  });
}
