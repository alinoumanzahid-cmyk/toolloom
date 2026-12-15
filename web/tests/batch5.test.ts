import { describe, it, expect } from 'vitest';
import { countdown, parseLocalDateTime } from '@/lib/dates/countdown';
import { ZONES, convertZone, formatInZone, formatOffset, offsetMinutes } from '@/lib/dates/zone';
import { formatText } from '@/lib/text/format';

describe('countdown', () => {
  it('parses datetime-local values and rejects nonsense', () => {
    expect(parseLocalDateTime('2026-12-25T10:30')).toBe(new Date(2026, 11, 25, 10, 30).getTime());
    expect(parseLocalDateTime('')).toBeNull();
    expect(parseLocalDateTime('2026-02-31T10:00')).toBeNull();
  });
  it('counts exactly one day', () => expect(countdown(0, 86400000)).toMatchObject({ days: 1, hours: 0, minutes: 0, seconds: 0, past: false }));
});

describe('time zones', () => {
  it('every listed zone is valid and has a sane offset', () => {
    for (const z of ZONES) {
      const o = offsetMinutes(Date.UTC(2026, 6, 1), z.id);
      expect(o).toBeGreaterThanOrEqual(-12 * 60);
      expect(o).toBeLessThanOrEqual(14 * 60);
    }
  });
  it('converting there and back returns the start (outside clock changes)', () => {
    for (const a of ZONES) for (const b of ZONES.slice(0, 8)) {
      const there = convertZone('2026-09-10', '13:45', a.id, b.id)!;
      const back = convertZone(there.date, there.time, b.id, a.id)!;
      expect(`${back.date} ${back.time}`).toBe('2026-09-10 13:45');
    }
  });
  it('does not crash on a time skipped by daylight saving', () => {
    const r = convertZone('2026-03-08', '02:30', 'America/New_York', 'UTC')!;
    expect(r.date).toBe('2026-03-08');
  });
  it('rejects bad input and formats offsets', () => {
    expect(convertZone('2026-02-30', '10:00', 'UTC', 'UTC')).toBeNull();
    expect(convertZone('2026-02-10', '25:00', 'UTC', 'UTC')).toBeNull();
    expect(formatOffset(330)).toBe('UTC+05:30');
    expect(formatOffset(-480)).toBe('UTC-08:00');
    expect(formatInZone(0, 'UTC')).toEqual({ date: '1970-01-01', time: '00:00', offsetMinutes: 0 });
  });
});

describe('text formatter', () => {
  const off = { trimLines: false, collapseSpaces: false, removeEmptyLines: false, removeDuplicates: false, sortLines: false, joinLines: false };
  it('does nothing with no options but normalises line endings', () => expect(formatText('a\r\nb', off)).toBe('a\nb'));
  it('keeps order for equal sort keys', () => expect(formatText('b\nB\na', { ...off, sortLines: true })).toBe('a\nb\nB'));
  it('handles a big paste quickly', () => {
    const big = Array.from({ length: 100000 }, (_, i) => `line   ${i % 500}  `).join('\n');
    const t = Date.now();
    const out = formatText(big, { ...off, trimLines: true, collapseSpaces: true, removeDuplicates: true, sortLines: true });
    expect(out.split('\n')).toHaveLength(500);
    expect(Date.now() - t).toBeLessThan(3000);
  });
});
