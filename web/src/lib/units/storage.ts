export type StorageUnit = { id: string; label: string; bytes: number };

export const STORAGE_UNITS: StorageUnit[] = [
  { id: 'B', label: 'Bytes (B)', bytes: 1 },
  { id: 'KB', label: 'Kilobytes (KB, 1,000 B)', bytes: 1e3 },
  { id: 'MB', label: 'Megabytes (MB)', bytes: 1e6 },
  { id: 'GB', label: 'Gigabytes (GB)', bytes: 1e9 },
  { id: 'TB', label: 'Terabytes (TB)', bytes: 1e12 },
  { id: 'PB', label: 'Petabytes (PB)', bytes: 1e15 },
  { id: 'KiB', label: 'Kibibytes (KiB, 1,024 B)', bytes: 2 ** 10 },
  { id: 'MiB', label: 'Mebibytes (MiB)', bytes: 2 ** 20 },
  { id: 'GiB', label: 'Gibibytes (GiB)', bytes: 2 ** 30 },
  { id: 'TiB', label: 'Tebibytes (TiB)', bytes: 2 ** 40 },
  { id: 'PiB', label: 'Pebibytes (PiB)', bytes: 2 ** 50 },
];

const bytesOf = (id: string): number => {
  const u = STORAGE_UNITS.find((x) => x.id === id);
  if (!u) throw new Error(`Unknown unit ${id}`);
  return u.bytes;
};

export function convertStorage(value: number, from: string, to: string): number {
  return Number(((value * bytesOf(from)) / bytesOf(to)).toPrecision(10));
}

/** File size must be above zero. */
export function filesFit(capacity: number, capacityUnit: string, fileSize: number, fileUnit: string): number {
  return Math.floor((capacity * bytesOf(capacityUnit)) / (fileSize * bytesOf(fileUnit)));
}
