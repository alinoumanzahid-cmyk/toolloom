import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';

// A missing translation key would show on the page as its raw name (for example "status.done").
const slugs = [...readFileSync('src/i18n/screens.ts', 'utf8').matchAll(/^\s+'([a-z0-9-]+)':\s*'[a-z0-9-]+'/gm)].map((m) => m[1]).filter((s) => s !== 'url-shortener');
const RAW = /\b(?:common|status|error|field|preset|result|label|hint|button|aria|unit|category|note|title|placeholder)\.[a-zA-Z][a-zA-Z0-9]*\b/;

for (const lang of ['', 'ja']) {
  test(`no raw translation keys on any tool page (${lang || 'en'})`, async ({ page }) => {
    test.setTimeout(240_000);
    for (const slug of slugs) {
      await page.goto(`${lang ? '/' + lang : ''}/${slug}`);
      const text = await page.locator('.tool-body').innerText();
      const hit = text.match(RAW);
      expect(hit, `${lang || 'en'}/${slug} shows "${hit?.[0]}"`).toBeNull();
    }
  });
}
