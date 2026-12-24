import { expect, test } from '@playwright/test';

test.beforeEach(({ page }) => {
  page.on('pageerror', (e) => { throw e; });
});

test('home shows popular tools and categories, and the header search finds tools', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Popular tools' }).locator('.card')).toHaveCount(8);
  await expect(page.locator('#all-tools .card')).toHaveCount(9);
  const search = page.getByRole('search');
  await search.getByLabel('Search tools').fill('image resiz');
  await expect(search.locator('li')).toHaveCount(1);
  await search.getByLabel('Search tools').fill('zzz');
  await expect(search.getByText('No tools match')).toBeVisible();
  await search.getByLabel('Search tools').fill('pdf merger');
  await search.getByLabel('Search tools').press('Enter');
  await expect(page).toHaveURL(/\/pdf-merger$/);
});

test('a category page lists its tools, and tool pages link to the rest of the category', async ({ page, request }) => {
  await page.goto('/tools/pdf');
  await expect(page.locator('.category-page .card')).toHaveCount(14);
  await page.locator('.category-page').getByRole('link', { name: /PDF Splitter/ }).click();
  await expect(page.getByRole('complementary').locator('li')).toHaveCount(8);
  expect((await request.get('/tools/nope')).status()).toBe(404);
  expect((await request.get('/opengraph-image')).headers()['content-type']).toContain('image/png');
});

const SLUGS = ['hourly-to-salary-calculator', 'salary-to-hourly-calculator', 'overtime-calculator', 'time-and-a-half-calculator', 'pay-raise-calculator', 'cash-back-calculator', 'loan-payoff-calculator', 'money-counter-calculator', 'million-to-billion-converter', 'price-per-square-foot-calculator', 'daily-compound-interest-calculator', 'apy-calculator', 'money-market-account-calculator', 'sip-calculator', 'stock-average-calculator', 'forex-compounding-calculator', 'savings-calculator', 'savings-goal-calculator', 'savings-withdrawal-calculator', 'how-long-to-save-calculator', 'future-value-calculator', 'investment-calculator', 'image-compressor', 'image-resizer', 'image-converter', 'percentage-calculator', 'word-counter', 'age-calculator', 'discount-calculator', 'loan-emi-calculator', 'unit-converter', 'case-converter', 'password-generator', 'date-difference-calculator', 'character-counter', 'profit-margin-calculator', 'roi-calculator', 'fuel-cost-calculator', 'storage-calculator', 'countdown-calculator', 'time-zone-converter', 'text-formatter', 'qr-code-generator', 'image-cropper', 'image-to-pdf', 'pdf-merger', 'pdf-splitter', 'pdf-page-extractor', 'pdf-compressor', 'currency-converter', 'bmi-calculator', 'compound-interest-calculator', 'roas-calculator', 'salary-calculator', 'image-rotator', 'image-to-base64', 'color-picker', 'jpg-to-png', 'png-to-jpg', 'webp-converter', 'heic-to-jpg', 'pdf-rotator', 'pdf-page-deleter', 'pdf-watermark', 'pdf-metadata-viewer', 'jpg-to-pdf', 'pdf-to-jpg', 'remove-duplicate-lines', 'remove-extra-spaces', 'text-reverser', 'text-sorter', 'find-and-replace', 'lorem-ipsum-generator', 'text-diff-checker', 'json-formatter', 'json-validator', 'base64-encoder-decoder', 'url-encoder-decoder', 'html-formatter', 'css-minifier', 'uuid-generator', 'random-number-generator', 'javascript-minifier', 'etsy-fee-calculator', 'ebay-fee-calculator', 'amazon-fba-calculator', 'shopify-profit-calculator', 'break-even-calculator', 'roas-break-even-calculator', 'vat-calculator', 'sales-tax-calculator', 'gst-calculator', 'shipping-cost-calculator', 'utm-link-builder', 'email-signature-generator', 'barcode-generator', 'invoice-generator', 'url-shortener', 'mov-to-mp4', 'mp4-to-mov', 'mkv-to-mp4', 'mp4-to-webm', 'webm-to-mp4', '3gp-to-mp4', 'mts-to-mp4', 'mp4-to-gif', 'mov-to-gif', 'avi-to-mp4', 'wmv-to-mp4', 'flv-to-mp4', 'mpeg-to-mp4', 'mp4-to-avi', 'mkv-to-avi', 'add-page-numbers-to-pdf', 'gpa-calculator', 'jwt-decoder', 'mortgage-calculator', 'mp4-to-mp3', 'pdf-to-text', 'random-picker-wheel', 'reorder-pdf-pages', 'sign-pdf', 'tip-calculator', 'unix-timestamp-converter', 'video-compressor', 'hash-generator', 'due-date-calculator', 'calorie-calculator', 'online-timer', 'stopwatch', 'color-converter', 'avif-to-jpg', 'number-to-words', 'roman-numeral-converter', 'password-strength-checker', 'text-to-binary', 'slug-generator', 'image-to-text', 'average-calculator', 'fraction-calculator', 'markup-calculator', 'cagr-calculator', 'pace-calculator', 'csv-to-json', 'json-to-csv', 'number-base-converter', 'morse-code-translator', 'fancy-text-generator', 'dice-roller', 'svg-to-png', 'file-size-calculator', 'auto-loan-calculator', 'payment-calculator', 'amortization-calculator', 'personal-loan-calculator', 'business-loan-calculator', 'student-loan-calculator', 'finance-calculator', 'interest-rate-calculator', 'simple-interest-calculator', 'apr-calculator', 'irr-calculator', 'bond-calculator', 'house-affordability-calculator', 'rent-calculator', 'real-estate-calculator', 'lease-calculator', 'credit-card-payoff-calculator', 'debt-consolidation-calculator', 'depreciation-calculator', 'budget-calculator', 'cash-back-or-low-interest-calculator', 'annuity-payout-calculator', 'roth-ira-calculator'];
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
