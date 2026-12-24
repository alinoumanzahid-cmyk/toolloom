// Keeps web/src/generated/lastmod.json: the day each page's text last changed, for the sitemap.
// A date only moves when that page's content does, because search engines ignore dates that always look new.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export function updateLastmod(root, tools) {
  const out = join(root, 'web/src/generated/lastmod.json');
  const i18n = 'web/src/i18n';
  const read = (p) => (existsSync(join(root, p)) ? JSON.parse(readFileSync(join(root, p), 'utf8')) : {});
  const old = read('web/src/generated/lastmod.json');
  const today = new Date().toISOString().slice(0, 10);
  const langs = Object.keys(read(`${i18n}/category-about.json`));
  const names = Object.fromEntries(langs.filter((l) => l !== 'en').map((l) => [l, read(`${i18n}/tools/${l}.json`).tools ?? {}]));
  const published = tools.filter((t) => t.status === 'published');
  const next = {};
  const put = (key, content, files) => {
    const hash = createHash('sha1').update(JSON.stringify(content)).digest('hex').slice(0, 12);
    let date = old[key]?.hash === hash ? old[key].date : today;
    // First run only: take the date of the last commit that touched the page's text.
    if (!old[key] && !existsSync(out)) {
      const changed = execFileSync('git', ['status', '--porcelain', '--', ...files], { cwd: root }).toString().trim();
      date = changed ? today : execFileSync('git', ['log', '-1', '--format=%cs', '--', ...files], { cwd: root }).toString().trim() || today;
    }
    next[key] = { hash, date };
  };
  for (const t of published) {
    const help = langs.filter((l) => l !== 'en').map((l) => `${i18n}/help/${l}/${t.slug}.json`);
    put(t.slug, [t, help.map(read), Object.values(names).map((n) => n[t.slug] ?? null)], [`tools-spec/tools/${t.slug}.json`, ...help]);
  }
  const about = read(`${i18n}/category-about.json`);
  for (const c of new Set(published.map((t) => t.category))) {
    put(`tools/${c}`, [langs.map((l) => about[l][c]), published.filter((t) => t.category === c).map((t) => t.slug)], [`${i18n}/category-about.json`]);
  }
  put('', [published.map((t) => t.slug), langs.map((l) => read(`${i18n}/ui/${l}.json`)['home.description'])], [`${i18n}/ui`]);
  writeFileSync(out, JSON.stringify(next, null, 1) + '\n');
}
