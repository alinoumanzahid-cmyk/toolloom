import { createHash } from 'node:crypto';
import { CODE_LENGTH, newCode } from './code';
import type { Store } from './store';

export const LIMITS = { perIpPerHour: 20, perDay: 5000, reportsPerIpPerHour: 10, reportsToDisable: 3 };

const sha = (s: string) => createHash('sha256').update(s).digest('hex');
const day = () => new Date().toISOString().slice(0, 10);

export type Created = { ok: true; code: string } | { ok: false; status: number; error: string };

/** Counts a use of `key` and says whether it is over `limit`. The window starts at the first use. */
async function over(store: Store, key: string, limit: number, seconds: number): Promise<boolean> {
  const n = Number(await store.cmd(['INCR', key]));
  if (n === 1) await store.cmd(['EXPIRE', key, seconds]);
  return n > limit;
}

export async function createShortLink(store: Store, url: string, ip: string): Promise<Created> {
  if (await over(store, `rl:${sha(ip)}`, LIMITS.perIpPerHour, 3600)) return { ok: false, status: 429, error: 'You have made a lot of links in the last hour. Please try again later.' };
  if (await over(store, `cap:${day()}`, LIMITS.perDay, 172800)) return { ok: false, status: 503, error: 'The service is very busy today. Please try again tomorrow.' };
  const ukey = `u:${sha(url)}`;
  const existing = await store.cmd(['GET', ukey]);
  // An older, longer code is not handed out again; it still redirects.
  if (typeof existing === 'string' && existing.length === CODE_LENGTH) {
    if ((await store.cmd(['GET', `off:${existing}`])) === null) return { ok: true, code: existing };
  }
  for (let i = 0; i < 6; i++) {
    const code = newCode();
    if ((await store.cmd(['SET', `s:${code}`, url, 'NX'])) === 'OK') {
      await store.cmd(['SET', ukey, code]);
      return { ok: true, code };
    }
  }
  return { ok: false, status: 503, error: 'A link could not be made. Please try again.' };
}

export type Lookup = { state: 'found'; url: string } | { state: 'off' } | { state: 'missing' };

export async function lookup(store: Store, code: string): Promise<Lookup> {
  if ((await store.cmd(['GET', `off:${code}`])) !== null) return { state: 'off' };
  const url = await store.cmd(['GET', `s:${code}`]);
  return typeof url === 'string' ? { state: 'found', url } : { state: 'missing' };
}

export const REASONS = ['spam', 'phishing', 'malware', 'illegal', 'other'] as const;
export type Reason = (typeof REASONS)[number];

export type Reported = { ok: true; disabled: boolean } | { ok: false; status: number; error: string };

/** Records a report. After a few reports the link is switched off until the owner reviews it. */
export async function reportLink(store: Store, code: string, reason: Reason, ip: string): Promise<Reported> {
  if (await over(store, `rr:${sha(ip)}`, LIMITS.reportsPerIpPerHour, 3600)) return { ok: false, status: 429, error: 'Too many reports from your connection. Please try again later.' };
  if ((await store.cmd(['GET', `s:${code}`])) === null) return { ok: false, status: 404, error: 'That short link was not found.' };
  // One report per person per link, so a single visitor cannot switch a link off alone.
  if ((await store.cmd(['SET', `rd:${code}:${sha(ip)}`, '1', 'NX', 'EX', 604800])) === null) return { ok: true, disabled: (await store.cmd(['GET', `off:${code}`])) !== null };
  await store.cmd(['LPUSH', 'reports', JSON.stringify({ code, reason, at: new Date().toISOString() })]);
  await store.cmd(['LTRIM', 'reports', 0, 999]);
  const count = Number(await store.cmd(['INCR', `rc:${code}`]));
  if (count >= LIMITS.reportsToDisable) { await store.cmd(['SET', `off:${code}`, '1']); return { ok: true, disabled: true }; }
  return { ok: true, disabled: false };
}
