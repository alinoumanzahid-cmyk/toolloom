export type UtmInput = { url: string; source: string; medium: string; campaign: string; id: string; term: string; content: string };
export type UtmOptions = { lowercase: boolean; spaces: 'encode' | 'underscore' | 'hyphen' };
export type UtmResult = { ok: true; url: string } | { ok: false; error: string };

const KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_id', 'utm_term', 'utm_content'];
const SAFE = (s: string) => encodeURIComponent(s);

function clean(v: string, o: UtmOptions): string {
  let t = v.trim();
  if (o.lowercase) t = t.toLowerCase();
  if (o.spaces === 'underscore') t = t.replace(/\s+/g, '_');
  else if (o.spaces === 'hyphen') t = t.replace(/\s+/g, '-');
  return t;
}

/** Adds utm_ parameters to a link. Existing utm_ parameters are replaced; other parameters and the #fragment are kept as written. */
export function buildUtm(i: UtmInput, o: UtmOptions): UtmResult {
  const url = i.url.trim();
  if (url === '') return { ok: false, error: 'Enter the web address (URL) of your page.' };
  let parsed: URL;
  try { parsed = new URL(url); } catch { return { ok: false, error: 'That is not a valid web address. Start with https:// or http://.' }; }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return { ok: false, error: 'The address must start with https:// or http://.' };
  const vals = { source: clean(i.source, o), medium: clean(i.medium, o), campaign: clean(i.campaign, o), id: clean(i.id, o), term: clean(i.term, o), content: clean(i.content, o) };
  if (vals.source === '') return { ok: false, error: 'Enter a campaign source, for example newsletter or google.' };
  if (vals.medium === '') return { ok: false, error: 'Enter a campaign medium, for example email or cpc.' };
  if (vals.campaign === '') return { ok: false, error: 'Enter a campaign name, for example spring_sale.' };
  const hashAt = url.indexOf('#');
  const hash = hashAt === -1 ? '' : url.slice(hashAt);
  const beforeHash = hashAt === -1 ? url : url.slice(0, hashAt);
  const qAt = beforeHash.indexOf('?');
  const base = qAt === -1 ? beforeHash : beforeHash.slice(0, qAt);
  const existing = (qAt === -1 ? '' : beforeHash.slice(qAt + 1)).split('&').filter((p) => p !== '' && !KEYS.includes(p.split('=')[0].toLowerCase()));
  const added: string[] = [];
  const add = (k: string, v: string) => { if (v !== '') added.push(`${k}=${SAFE(v)}`); };
  add('utm_source', vals.source); add('utm_medium', vals.medium); add('utm_campaign', vals.campaign);
  add('utm_id', vals.id); add('utm_term', vals.term); add('utm_content', vals.content);
  return { ok: true, url: `${base}?${[...existing, ...added].join('&')}${hash}` };
}
