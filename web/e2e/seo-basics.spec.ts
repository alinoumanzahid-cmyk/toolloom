import { expect, test } from '@playwright/test';

test('home pages name the site and carry a preview image', async ({ page }) => {
  for (const path of ['/', '/de']) {
    await page.goto(path);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /opengraph-image/);
    const data = await page.locator('script[type="application/ld+json"]').textContent();
    expect(JSON.parse(data!)['@graph'].map((x: { '@type': string }) => x['@type'])).toEqual(['Organization', 'WebSite']);
  }
});

test('category pages have an introduction in their own language', async ({ page }) => {
  await page.goto('/tools/security');
  await expect(page.locator('.category-about')).toContainText('password manager');
  await page.goto('/fr/tools/security');
  await expect(page.locator('.category-about')).toContainText('mots de passe');
});

test('short translated descriptions get a second sentence', async ({ page }) => {
  await page.goto('/es/how-long-to-save-calculator');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /Herramienta online gratis, sin registro\.$/);
});

test('the sitemap says when pages changed', async ({ request }) => {
  const xml = await (await request.get('/sitemap.xml')).text();
  expect(xml).toMatch(/\/word-counter<\/loc>[\s\S]{0,3000}?<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/);
});

test('results stay a proper list for screen readers', async ({ page }) => {
  await page.goto('/compound-interest-calculator');
  await expect(page.locator('dl.result-list').first()).not.toHaveAttribute('role', 'status');
});

test('pages improved from search data keep their guide and table', async ({ page }) => {
  await page.goto('/es/fraction-calculator');
  await expect(page).toHaveTitle(/Calculadora de fracciones online/);
  await expect(page.getByRole('heading', { name: 'Cómo sumar y restar fracciones' })).toBeVisible();
  await expect(page.locator('.info-table')).toContainText('0.125');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
  await page.goto('/ja/average-calculator');
  await expect(page).toHaveTitle(/平均計算サイト/);
  await expect(page.getByRole('heading', { name: 'Excelで平均を求める方法' })).toBeVisible();
});

test('counter pages keep their new titles and guides', async ({ page }) => {
  await page.goto('/character-counter');
  await expect(page).toHaveTitle(/Check Character Count Online/);
  await expect(page.getByRole('heading', { name: 'With or without spaces?' })).toBeVisible();
  await expect(page.locator('.info-table')).toContainText('2,200');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
  await page.goto('/de/word-counter');
  await expect(page).toHaveTitle(/Text und Zeichen online zählen/);
  await expect(page.locator('.info-table')).toContainText('Sprechzeit');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
});

test('the space remover page keeps its title and guide', async ({ page }) => {
  await page.goto('/remove-extra-spaces');
  await expect(page).toHaveTitle(/Space Remover/);
  await expect(page.getByRole('heading', { name: 'Need to remove every space?' })).toBeVisible();
  await expect(page.locator('.info-table')).toContainText('zero-width');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
});
