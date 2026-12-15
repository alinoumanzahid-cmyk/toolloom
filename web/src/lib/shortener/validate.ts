export type Target = { ok: true; url: string } | { ok: false; error: string };

const SHORTENERS = ['bit.ly', 't.co', 'tinyurl.com', 'goo.gl', 'ow.ly', 'is.gd', 'buff.ly', 'rebrand.ly', 'cutt.ly', 'shorturl.at', 'tiny.cc', 'rb.gy', 'v.gd', 'lnkd.in'];
const LOCAL_ENDINGS = ['.local', '.localhost', '.internal', '.lan', '.home', '.corp', '.intranet', '.test', '.example', '.invalid'];
const OTHER_SCHEMES = /^(javascript|data|file|ftp|mailto|tel|blob|vbscript|sms|about|chrome|view-source):/i;

export const MAX_URL = 2000;

const matches = (host: string, domain: string) => host === domain || host.endsWith(`.${domain}`);

/**
 * Checks a link before it is shortened and returns it in a standard form.
 * `ownHosts` are the addresses of this website, which cannot be shortened (no loops).
 */
export function validateTarget(raw: string, ownHosts: string[] = []): Target {
  const text = raw.trim();
  if (text === '') return { ok: false, error: 'Paste the link you want to shorten.' };
  if (text.length > MAX_URL) return { ok: false, error: `The link is too long. The limit is ${MAX_URL} characters.` };
  if (/[\s\u0000-\u001f\u007f]/.test(text)) return { ok: false, error: 'The link cannot contain spaces or hidden characters.' };
  if (OTHER_SCHEMES.test(text)) return { ok: false, error: 'Only web links that start with http:// or https:// can be shortened.' };
  let withScheme = text;
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(text)) {
    if (!/^https?:\/\//i.test(text)) return { ok: false, error: 'Only web links that start with http:// or https:// can be shortened.' };
  } else withScheme = `https://${text}`;
  let u: URL;
  try { u = new URL(withScheme); } catch { return { ok: false, error: 'That does not look like a valid web address.' }; }
  if (u.protocol !== 'http:' && u.protocol !== 'https:') return { ok: false, error: 'Only web links that start with http:// or https:// can be shortened.' };
  if (u.username !== '' || u.password !== '') return { ok: false, error: 'Links that contain a username or password cannot be shortened.' };
  if (u.port !== '') return { ok: false, error: 'Links with a custom port number cannot be shortened.' };
  const host = u.hostname.toLowerCase().replace(/\.$/, '');
  if (host.startsWith('[') || /^\d+\.\d+\.\d+\.\d+$/.test(host)) return { ok: false, error: 'Links to IP addresses cannot be shortened. Use a web address with a name.' };
  if (host === 'localhost' || LOCAL_ENDINGS.some((e) => host.endsWith(e))) return { ok: false, error: 'Links to local or private addresses cannot be shortened.' };
  if (!/\.([a-z]{2,}|xn--[a-z0-9-]+)$/.test(host)) return { ok: false, error: 'That does not look like a valid web address.' };
  if (ownHosts.some((h) => matches(host, h.toLowerCase().replace(/^www\./, '')))) return { ok: false, error: 'This is already a link on this website. Shorten a link to another website.' };
  if (SHORTENERS.some((d) => matches(host, d))) return { ok: false, error: 'This link is already shortened. Use the original link instead.' };
  if (u.hostname !== host) u.hostname = host;
  return { ok: true, url: u.href };
}
