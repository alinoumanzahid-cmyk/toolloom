import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { ALPHABET, CODE_LENGTH, CODE_PATTERN, codeFromInput, newCode } from '@/lib/shortener/code';
import { createShortLink, lookup, LIMITS, reportLink } from '@/lib/shortener/service';
import { getStore, memoryStore } from '@/lib/shortener/store';

describe('short codes', () => {
  it('are the right length and use only the allowed letters', () => {
    for (let i = 0; i < 500; i++) {
      const c = newCode();
      expect(c).toHaveLength(CODE_LENGTH);
      expect(c).toMatch(CODE_PATTERN);
    }
  });
  it('do not repeat in a large sample and use the whole alphabet', () => {
    const seen = new Set<string>();
    const letters = new Set<string>();
    for (let i = 0; i < 5000; i++) { const c = newCode(); seen.add(c); for (const ch of c) letters.add(ch); }
    // With 5 characters, an occasional repeat in 5,000 is expected; createShortLink retries on a clash.
    expect(seen.size).toBeGreaterThan(4990);
    expect(letters.size).toBe(ALPHABET.length);
  });
  it('never use biased values (bytes at or above the cut-off are skipped)', () => {
    const limit = 256 - (256 % ALPHABET.length);
    const bytes = [255, limit, limit + 1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
    expect(newCode(() => Uint8Array.from(bytes))).toBe([0, 1, 2, 3, 4].map((i) => ALPHABET[i]).join(''));
  });
  it('are read from a pasted short link or a bare code', () => {
    expect(codeFromInput('https://toolloom.com/s/abc2345')).toBe('abc2345');
    expect(codeFromInput(' https://x.com/s/abc2345/?a=1 ')).toBe('abc2345');
    expect(codeFromInput('abc2345')).toBe('abc2345');
    expect(codeFromInput('toolloom.pro/s/abc23')).toBe('abc23');
    expect(codeFromInput('abc23x')).toBeNull();
    expect(codeFromInput('abc')).toBeNull();
    expect(codeFromInput('abc0O1l')).toBeNull();
    expect(codeFromInput('https://x.com/other/abc2345')).toBeNull();
  });
});

describe('short link service', () => {
  it('creates, finds and reuses a link for the same address', async () => {
    const store = memoryStore();
    const a = await createShortLink(store, 'https://example.com/page', '1.1.1.1');
    expect(a.ok).toBe(true);
    if (!a.ok) return;
    expect(await lookup(store, a.code)).toEqual({ state: 'found', url: 'https://example.com/page' });
    const b = await createShortLink(store, 'https://example.com/page', '2.2.2.2');
    expect(b).toEqual(a);
    const c = await createShortLink(store, 'https://example.com/other', '1.1.1.1');
    expect(c.ok && c.code !== a.code).toBe(true);
  });
  it('gives a new short code for an address that only had an old 7-character one, and keeps the old one working', async () => {
    const store = memoryStore();
    const first = await createShortLink(store, 'https://example.com/old', '1.1.1.1');
    if (!first.ok) throw new Error('not made');
    const key = 'u:' + createHash('sha256').update('https://example.com/old').digest('hex');
    await store.cmd(['SET', 's:abc2345', 'https://example.com/old']);
    await store.cmd(['SET', key, 'abc2345']);
    const next = await createShortLink(store, 'https://example.com/old', '1.1.1.1');
    expect(next.ok && next.code.length).toBe(CODE_LENGTH);
    expect(await lookup(store, 'abc2345')).toEqual({ state: 'found', url: 'https://example.com/old' });
  });
  it('reports an unknown code as missing', async () => {
    expect(await lookup(memoryStore(), 'abc2345')).toEqual({ state: 'missing' });
  });
  it('limits how many links one connection can make in an hour', async () => {
    let t = 0;
    const store = memoryStore(() => t);
    for (let i = 0; i < LIMITS.perIpPerHour; i++) expect((await createShortLink(store, `https://example.com/${i}`, '9.9.9.9')).ok).toBe(true);
    const r = await createShortLink(store, 'https://example.com/extra', '9.9.9.9');
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.status).toBe(429);
    expect((await createShortLink(store, 'https://example.com/other-person', '8.8.8.8')).ok).toBe(true);
    t += 3601 * 1000;
    expect((await createShortLink(store, 'https://example.com/later', '9.9.9.9')).ok).toBe(true);
  });
  it('switches a link off after reports from three different people, and counts each person once', async () => {
    const store = memoryStore();
    const made = await createShortLink(store, 'https://example.com/bad', '1.1.1.1');
    if (!made.ok) throw new Error('not made');
    expect(await reportLink(store, made.code, 'spam', '10.0.0.1')).toEqual({ ok: true, disabled: false });
    expect(await reportLink(store, made.code, 'spam', '10.0.0.1')).toEqual({ ok: true, disabled: false });
    expect(await reportLink(store, made.code, 'phishing', '10.0.0.2')).toEqual({ ok: true, disabled: false });
    expect(await lookup(store, made.code)).toEqual({ state: 'found', url: 'https://example.com/bad' });
    expect(await reportLink(store, made.code, 'malware', '10.0.0.3')).toEqual({ ok: true, disabled: true });
    expect(await lookup(store, made.code)).toEqual({ state: 'off' });
    // a switched-off link is not handed out again for the same address
    const again = await createShortLink(store, 'https://example.com/bad', '1.1.1.1');
    expect(again.ok && again.code !== made.code).toBe(true);
  });
  it('rejects a report for a link that does not exist', async () => {
    const r = await reportLink(memoryStore(), 'abc2345', 'spam', '1.1.1.1');
    expect(r.ok).toBe(false);
  });
});

describe('storage selection', () => {
  it('is off when nothing is configured', () => {
    expect(getStore({})).toBeNull();
  });
  it('uses the Vercel and Upstash variable names', () => {
    expect(getStore({ UPSTASH_REDIS_REST_URL: 'https://x', UPSTASH_REDIS_REST_TOKEN: 't' })).not.toBeNull();
    expect(getStore({ KV_REST_API_URL: 'https://x', KV_REST_API_TOKEN: 't' })).not.toBeNull();
    expect(getStore({ KV_REST_API_URL: 'https://x' })).toBeNull();
  });
  it('allows the in-memory test store only outside Vercel', () => {
    expect(getStore({ SHORTENER_STORE: 'memory' })).not.toBeNull();
    expect(getStore({ SHORTENER_STORE: 'memory', VERCEL: '1' })).toBeNull();
  });
});
