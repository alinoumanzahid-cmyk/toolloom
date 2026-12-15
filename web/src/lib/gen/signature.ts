export type SignatureFields = { name: string; title: string; company: string; phone: string; email: string; website: string; address: string; color: string; font: 'arial' | 'georgia' | 'verdana' | 'trebuchet' };
export type SignatureResult = { ok: true; html: string } | { ok: false; error: string };

export const FONTS: Record<SignatureFields['font'], { label: string; css: string }> = {
  arial: { label: 'Arial', css: 'Arial, Helvetica, sans-serif' },
  georgia: { label: 'Georgia', css: 'Georgia, Times, serif' },
  verdana: { label: 'Verdana', css: 'Verdana, Geneva, sans-serif' },
  trebuchet: { label: 'Trebuchet MS', css: "'Trebuchet MS', Helvetica, sans-serif" },
};

export function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;');
}

const EMAIL = /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/;
export function websiteHref(w: string): string | null {
  const t = w.trim();
  if (t === '') return '';
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(t) ? t : `https://${t}`;
  try {
    const u = new URL(withScheme);
    return u.protocol === 'http:' || u.protocol === 'https:' ? withScheme : null;
  } catch { return null; }
}

/** Table based HTML with inline styles, because email programs ignore style sheets. Every value typed by the user is escaped. */
export function signatureHtml(f: SignatureFields): SignatureResult {
  const name = f.name.trim();
  if (name === '') return { ok: false, error: 'Enter your name.' };
  const email = f.email.trim();
  if (email !== '' && !EMAIL.test(email)) return { ok: false, error: 'The email address does not look right.' };
  const href = websiteHref(f.website);
  if (href === null) return { ok: false, error: 'The website must be a web address such as example.com or https://example.com.' };
  const color = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(f.color) ? f.color.toLowerCase() : '#0b5fff';
  const font = FONTS[f.font]?.css ?? FONTS.arial.css;
  const e = escapeHtml;
  const lines: string[] = [];
  lines.push(`<div style="font-size:16px;font-weight:bold;color:#111111;">${e(name)}</div>`);
  const role = [f.title.trim(), f.company.trim()].filter(Boolean).map(e).join(' | ');
  if (role) lines.push(`<div style="color:${color};">${role}</div>`);
  const contact: string[] = [];
  const phone = f.phone.trim();
  if (phone) contact.push(`<a href="tel:${e(phone.replace(/[^0-9+]/g, ''))}" style="color:#333333;text-decoration:none;">${e(phone)}</a>`);
  if (email) contact.push(`<a href="mailto:${e(email)}" style="color:#333333;text-decoration:none;">${e(email)}</a>`);
  if (href) contact.push(`<a href="${e(href)}" style="color:#333333;text-decoration:none;">${e(f.website.trim())}</a>`);
  if (contact.length) lines.push(`<div style="margin-top:6px;">${contact.join(' &nbsp;|&nbsp; ')}</div>`);
  const address = f.address.trim();
  if (address) lines.push(`<div style="color:#666666;">${e(address)}</div>`);
  const html = `<table cellpadding="0" cellspacing="0" border="0" style="font-family:${font};font-size:14px;line-height:1.4;color:#333333;"><tr><td style="border-left:3px solid ${color};padding-left:12px;">${lines.join('')}</td></tr></table>`;
  return { ok: true, html };
}
