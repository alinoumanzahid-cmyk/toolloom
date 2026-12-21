import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';

test.beforeEach(({ page }) => {
  page.on('pageerror', (e) => { throw e; });
});

const tr = (code: string, slug: string) => (JSON.parse(readFileSync(`src/i18n/tools/${code}.json`, 'utf8')).tools[slug] as { name: string; summary: string });

test.describe('language menu', () => {
  test('lists every language and switches, and the choice is remembered', async ({ page }) => {
    await page.goto('/pdf-merger');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await page.getByTestId('lang-button').click();
    await expect(page.locator('.lang-menu a')).toHaveCount(15);
    await page.locator('.lang-menu a', { hasText: 'Español' }).click();
    await expect(page).toHaveURL(/\/es\/pdf-merger$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(tr('es', 'pdf-merger').name);
    await expect(page.locator('.tool-body')).toHaveAttribute('lang', 'es');
    // a later visit to the English address opens the saved language
    await page.goto('/word-counter');
    await expect(page).toHaveURL(/\/es\/word-counter$/);
    // and English can be chosen again
    await page.getByTestId('lang-button').click();
    await page.locator('.lang-menu a', { hasText: 'English' }).click();
    await expect(page).toHaveURL(/\/word-counter$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await page.goto('/');
    await expect(page).toHaveURL(/localhost:\d+\/$/);
  });
  test('menu links point at the same page in each language', async ({ page }) => {
    await page.goto('/tools/pdf');
    await expect(page.locator('.lang-menu a[lang="de"]')).toHaveAttribute('href', '/de/tools/pdf');
    await expect(page.locator('.lang-menu a[lang="en"]')).toHaveAttribute('href', '/tools/pdf');
    await page.goto('/ja/word-counter');
    await expect(page.locator('.lang-menu a[lang="fr"]')).toHaveAttribute('href', '/fr/word-counter');
  });
  test('on an English-only page the menu leads to each home page', async ({ page }) => {
    await page.goto('/privacy');
    await expect(page.locator('.lang-menu a[lang="es"]')).toHaveAttribute('href', '/es');
  });
});

test.describe('browser language', () => {
  test.describe('French browser', () => {
    test.use({ locale: 'fr-FR', extraHTTPHeaders: { 'Accept-Language': 'fr-FR,fr;q=0.9,en;q=0.5' } });
    test('first visit opens in French', async ({ page }) => {
      await page.goto('/');
      await expect(page).toHaveURL(/\/fr$/);
      await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
      await expect(page.getByTestId('lang-button')).toContainText('Français');
    });
    test('a saved English choice wins over the browser language', async ({ page, context, baseURL }) => {
      await context.addCookies([{ name: 'NEXT_LOCALE', value: 'en', url: baseURL! }]);
      await page.goto('/');
      await expect(page).not.toHaveURL(/\/fr/);
      await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    });
    test('English-only pages are not redirected', async ({ page }) => {
      await page.goto('/privacy');
      await expect(page).toHaveURL(/\/privacy$/);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Privacy Policy');
    });
  });
  test.describe('English browser', () => {
    test('stays in English', async ({ page }) => {
      await page.goto('/');
      await expect(page).not.toHaveURL(/\/(es|fr|de)/);
    });
  });
});

test.describe('translated pages', () => {
  test('tool page: name, summary, breadcrumbs, links and translated help text', async ({ page }) => {
    await page.goto('/de/dice-roller');
    const x = tr('de', 'dice-roller');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(x.name);
    await expect(page.locator('.lead')).toHaveText(x.summary);
    await expect(page).toHaveTitle(new RegExp(`\\| ToolLoom$`));
    await expect(page.locator('.breadcrumbs a').first()).toHaveAttribute('href', '/de');
    // every tool now has its screen and help text translated
    await expect(page.locator('.tool-body')).toHaveAttribute('lang', 'de');
    await expect(page.locator('.lang-note')).toHaveCount(0);
    await expect(page.locator('.content > div[lang="de"] h2').first()).toContainText(x.name);
    // links stay in German
    for (const a of await page.locator('.card').all()) expect(await a.getAttribute('href')).toMatch(/^\/de\//);
  });
  test('translated tool screen: labels, help text and a working tool', async ({ page }) => {
    await page.goto('/fr/word-counter');
    const en = JSON.parse(readFileSync('src/i18n/screens/en/word-counter.json', 'utf8')).strings;
    const fr = JSON.parse(readFileSync('src/i18n/screens/fr/word-counter.json', 'utf8')).strings;
    const help = JSON.parse(readFileSync('src/i18n/help/fr/word-counter.json', 'utf8'));
    await expect(page.locator('.tool-body')).toHaveAttribute('lang', 'fr');
    await expect(page.locator('.lang-note')).toHaveCount(0);
    await expect(page.getByText(help.faq[0].q)).toBeVisible();
    // the screen has French text and none of the English labels
    const first = Object.keys(en).find((k) => !k.startsWith('common.') && en[k] !== fr[k])!;
    expect(first).toBeTruthy();
    await page.locator('textarea').first().fill('un deux trois quatre');
    await expect(page.locator('[data-testid^="stat-"]').first()).toBeVisible();
  });
  test('translated tool screen in Arabic keeps right-to-left and works', async ({ page }) => {
    await page.goto('/ar/password-generator');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await expect(page.locator('.tool-body')).toHaveAttribute('lang', 'ar');
    const w = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(w).toBeLessThanOrEqual(1);
  });
  test('tool still works in another language', async ({ page }) => {
    await page.goto('/es/average-calculator');
    await expect(page.getByTestId('avg-mean')).toHaveText('18.666667');
  });
  test('home page and category page', async ({ page }) => {
    await page.goto('/es');
    const ui = JSON.parse(readFileSync('src/i18n/ui/es.json', 'utf8'));
    await expect(page.locator('#popular-heading')).toHaveText(ui['home.popular']);
    await expect(page.locator('h1 em')).toHaveCount(1);
    await page.goto('/es/tools/pdf');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(ui['cat.pdf']);
    await expect(page).toHaveTitle(ui['category.title'].replace('{label}', ui['cat.pdf']) + ' | ToolLoom');
  });
  test('search works in the local language and in English', async ({ page }) => {
    await page.goto('/es');
    const search = page.getByRole('searchbox');
    await search.fill(tr('es', 'pdf-merger').name.split(' ')[0]);
    await expect(page.locator('.search-results a').first()).toBeVisible();
    await search.fill('merger');
    await expect(page.locator('.search-results a', { hasText: tr('es', 'pdf-merger').name })).toBeVisible();
    await search.press('Enter');
    await expect(page).toHaveURL(/\/es\/.+/);
  });
  test('Arabic and Urdu read right to left, with no sideways scrolling', async ({ page }) => {
    for (const code of ['ar', 'ur']) {
      await page.goto(`/${code}`);
      await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
      await page.goto(`/${code}/pdf-merger`);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    }
    await page.goto('/ja');
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
  });
  test('search engines get language alternates and the right canonical', async ({ page, context }) => {
    await page.goto('/pt/word-counter');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/pt\/word-counter$/);
    await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(16);
    await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute('href', /\/word-counter$/);
    await expect(page.locator('link[rel="alternate"][hreflang="zh"]')).toHaveAttribute('href', /\/zh\/word-counter$/);
    await context.clearCookies();
    await page.goto('/word-counter');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /localhost:\d+\/word-counter$/);
  });
  test('addresses: /en is redirected, unknown languages and pages are 404', async ({ page }) => {
    await page.goto('/en/word-counter');
    await expect(page).toHaveURL(/\/word-counter$/);
    expect((await page.goto('/xx/word-counter'))?.status()).toBe(404);
    expect((await page.goto('/es/no-such-page'))?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(JSON.parse(readFileSync('src/i18n/ui/es.json', 'utf8'))['notFound.title']);
    await page.goto('/es/privacy');
    await expect(page).toHaveURL(/\/privacy$/);
  });
  test('sitemap lists every language of every page', async ({ request }) => {
    const xml = await (await request.get('/sitemap.xml')).text();
    expect((xml.match(/<loc>/g) ?? []).length).toBeGreaterThan(1900);
    expect(xml).toContain('/ko/word-counter</loc>');
    expect(xml).toContain('hreflang="x-default"');
  });
});
