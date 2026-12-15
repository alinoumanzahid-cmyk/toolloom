import { expect, test } from '@playwright/test';

test.beforeEach(({ page }) => {
  page.on('pageerror', (e) => { throw e; });
});

test('home lists tools and search filters them', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const grid = page.locator('.search .card');
  await expect(grid).toHaveCount(91);
  await page.getByLabel('Search tools').fill('resiz');
  await expect(grid).toHaveCount(1);
  await page.getByLabel('Search tools').fill('zzz');
  await expect(grid).toHaveCount(0);
  await expect(page.getByText('No tools match')).toBeVisible();
});

const SLUGS = ['image-compressor', 'image-resizer', 'image-converter', 'percentage-calculator', 'word-counter', 'age-calculator', 'discount-calculator', 'loan-emi-calculator', 'unit-converter', 'case-converter', 'password-generator', 'date-difference-calculator', 'character-counter', 'profit-margin-calculator', 'roi-calculator', 'fuel-cost-calculator', 'storage-calculator', 'countdown-calculator', 'time-zone-converter', 'text-formatter', 'qr-code-generator', 'image-cropper', 'image-to-pdf', 'pdf-merger', 'pdf-splitter', 'pdf-page-extractor', 'pdf-compressor', 'currency-converter', 'bmi-calculator', 'compound-interest-calculator', 'roas-calculator', 'salary-calculator', 'image-rotator', 'image-to-base64', 'color-picker', 'jpg-to-png', 'png-to-jpg', 'webp-converter', 'heic-to-jpg', 'pdf-rotator', 'pdf-page-deleter', 'pdf-watermark', 'pdf-metadata-viewer', 'jpg-to-pdf', 'pdf-to-jpg', 'remove-duplicate-lines', 'remove-extra-spaces', 'text-reverser', 'text-sorter', 'find-and-replace', 'lorem-ipsum-generator', 'text-diff-checker', 'json-formatter', 'json-validator', 'base64-encoder-decoder', 'url-encoder-decoder', 'html-formatter', 'css-minifier', 'uuid-generator', 'random-number-generator', 'javascript-minifier', 'etsy-fee-calculator', 'ebay-fee-calculator', 'amazon-fba-calculator', 'shopify-profit-calculator', 'break-even-calculator', 'roas-break-even-calculator', 'vat-calculator', 'sales-tax-calculator', 'gst-calculator', 'shipping-cost-calculator', 'utm-link-builder', 'email-signature-generator', 'barcode-generator', 'invoice-generator', 'url-shortener', 'mov-to-mp4', 'mp4-to-mov', 'mkv-to-mp4', 'mp4-to-webm', 'webm-to-mp4', '3gp-to-mp4', 'mts-to-mp4', 'mp4-to-gif', 'mov-to-gif', 'avi-to-mp4', 'wmv-to-mp4', 'flv-to-mp4', 'mpeg-to-mp4', 'mp4-to-avi', 'mkv-to-avi'];
const WITH_RELATED = ['image-compressor', 'image-resizer', 'image-converter'];

for (const slug of SLUGS) {
  test(`${slug}: SEO basics`, async ({ page, request }) => {
    await page.goto(`/${slug}`);
    await expect(page.locator('h1')).toHaveCount(1);
    expect(await page.title()).toMatch(/\S/);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.{70,}/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp(`/${slug}$`));
    await expect(page.locator('meta[property="og:title"]')).toHaveCount(1);
    const ld = await page.locator('script[type="application/ld+json"]').first().textContent();
    const graph = JSON.parse(ld!);
    expect(graph.map((g: { '@type': string }) => g['@type'])).toEqual(['WebApplication', 'BreadcrumbList', 'FAQPage']);
    await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toBeVisible();
    if (WITH_RELATED.includes(slug)) await expect(page.getByRole('heading', { name: 'Related tools' })).toBeVisible();
    const sitemap = await (await request.get('/sitemap.xml')).text();
    expect(sitemap).toContain(`/${slug}`);
    expect(await (await request.get('/robots.txt')).text()).toContain('Sitemap:');
  });

  test(`${slug}: no horizontal scroll`, async ({ page }) => {
    await page.goto(`/${slug}`);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(overflow).toBe(false);
  });
}

test('security headers are sent', async ({ request }) => {
  const r = await request.get('/');
  expect(r.headers()['content-security-policy']).toContain("frame-ancestors 'none'");
  expect(r.headers()['x-content-type-options']).toBe('nosniff');
  expect(r.headers()['strict-transport-security']).toBeTruthy();
});
