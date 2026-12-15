import { expect, test } from '@playwright/test';

const pages: [string, string][] = [
  ['/about', 'About Us'],
  ['/contact', 'Contact Us'],
  ['/privacy', 'Privacy Policy'],
  ['/terms', 'Terms and Conditions'],
];

for (const [path, h1] of pages) {
  test(`${path} renders with SEO basics`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('h1')).toHaveText(h1);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp(`${path}$`));
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.{40,}/);
  });
}

test('footer links reach every legal page and the sitemap lists them', async ({ page, request }) => {
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Company and legal' });
  for (const name of ['About', 'Contact', 'Privacy Policy', 'Terms']) await expect(nav.getByRole('link', { name })).toBeVisible();
  const sitemap = await (await request.get('/sitemap.xml')).text();
  for (const [path] of pages) expect(sitemap).toContain(path);
});

test('contact page offers a mailto link and collects no data', async ({ page }) => {
  await page.goto('/contact');
  await expect(page.locator('a[href^="mailto:"]')).toBeVisible();
  await expect(page.locator('form')).toHaveCount(0);
});
