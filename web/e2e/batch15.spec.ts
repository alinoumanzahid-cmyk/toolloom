import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

test.beforeEach(({ page }) => {
  page.on('pageerror', (e) => { throw e; });
});
const out = (page: Page) => page.getByTestId('gen-out');

test('barcode generator: types, check digit, errors, PNG and SVG downloads', async ({ page }) => {
  await page.goto('/barcode-generator');
  await page.getByLabel('Text or number').fill('ToolLoom 26');
  await expect(page.getByTestId('bc-text')).toContainText('ToolLoom 26');
  const bars = await page.getByTestId('bc-svg').locator('rect').count();
  expect(bars).toBeGreaterThan(20);
  const [png] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download PNG' }).click()]);
  expect(png.suggestedFilename()).toBe('barcode-code128.png');
  expect(readFileSync((await png.path())!).subarray(1, 4).toString()).toBe('PNG');
  const [svg] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download SVG' }).click()]);
  expect(readFileSync((await svg.path())!, 'utf8')).toMatch(/^<svg xmlns=.*<rect/);
  await page.getByLabel('Barcode type').selectOption('ean13');
  await page.getByLabel('Text or number').fill('590123412345');
  await expect(page.getByTestId('bc-text')).toContainText('5901234123457');
  await page.getByLabel('Text or number').fill('5901234123458');
  await expect(page.locator('.error')).toContainText('should be 7');
  await page.getByLabel('Text or number').fill('123');
  await expect(page.locator('.error')).toContainText('12 digits');
  await page.getByLabel('Barcode type').selectOption('upca');
  await page.getByLabel('Text or number').fill('03600029145');
  await expect(page.getByTestId('bc-text')).toContainText('036000291452');
  await page.getByLabel('Barcode type').selectOption('code39');
  await page.getByLabel('Text or number').fill('sku_1');
  await expect(page.locator('.error')).toContainText('cannot hold “_”');
});

test('utm link builder', async ({ page }) => {
  await page.goto('/utm-link-builder');
  await page.getByLabel('Website URL').fill('https://example.com/page?ref=abc#top');
  await expect(page.locator('.error')).toContainText('campaign source');
  await page.getByLabel(/^Campaign source/).fill('News Letter');
  await page.getByLabel(/^Campaign medium/).fill('email');
  await page.getByLabel(/^Campaign name/).fill('spring_sale');
  await expect(out(page)).toHaveValue('https://example.com/page?ref=abc&utm_source=News%20Letter&utm_medium=email&utm_campaign=spring_sale#top');
  await page.getByLabel('Make all values lower case').check();
  await page.getByLabel('Spaces in values').selectOption('underscore');
  await expect(out(page)).toHaveValue('https://example.com/page?ref=abc&utm_source=news_letter&utm_medium=email&utm_campaign=spring_sale#top');
  await page.getByLabel('Website URL').fill('example.com');
  await expect(page.locator('.error')).toContainText('not a valid web address');
});

test('email signature generator escapes input and shows a preview', async ({ page }) => {
  await page.goto('/email-signature-generator');
  await page.getByLabel('Full name').fill('<img src=x onerror=alert(1)> Ali');
  await page.getByLabel('Job title').fill('Manager');
  await page.getByRole('textbox', { name: 'Company' }).fill('ToolLoom');
  await page.getByRole('textbox', { name: 'Phone' }).fill('+44 20 7946 0958');
  await page.getByLabel('Email', { exact: true }).fill('ali@example.com');
  await page.getByRole('textbox', { name: 'Website' }).fill('example.com');
  const preview = page.getByTestId('sig-preview');
  await expect(preview).toContainText('<img src=x onerror=alert(1)> Ali');
  await expect(preview.locator('img')).toHaveCount(0);
  await expect(preview.locator('a[href="mailto:ali@example.com"]')).toBeVisible();
  await expect(preview.locator('a[href="tel:+442079460958"]')).toBeVisible();
  await expect(preview.locator('a[href="https://example.com"]')).toBeVisible();
  expect(await out(page).inputValue()).toContain('&lt;img src=x onerror=alert(1)&gt; Ali');
  await page.getByRole('textbox', { name: 'Website' }).fill('javascript:alert(1)');
  await expect(page.locator('.error')).toContainText('must be a web address');
  await page.getByRole('textbox', { name: 'Website' }).fill('');
  await page.getByLabel('Email', { exact: true }).fill('nope');
  await expect(page.locator('.error')).toContainText('email address does not look right');
});

test('invoice generator: totals, validation and PDF download', async ({ page }) => {
  await page.goto('/invoice-generator');
  await page.getByLabel('From (your details)').fill('Acme Studio\n1 High Street\nLondon');
  await page.getByLabel('Bill to (client)').fill('Client Ltd\n2 Low Road');
  await page.getByLabel('Description 1').fill('Website design');
  await page.getByLabel('Unit price 1').fill('1200');
  await page.getByRole('button', { name: 'Add a line' }).click();
  await page.getByLabel('Description 2').fill('Hosting (12 months)');
  await page.getByLabel('Qty 2').fill('12');
  await page.getByLabel('Unit price 2').fill('9.99');
  await page.getByLabel('Discount (%)').fill('10');
  await page.getByLabel('Tax rate (%)').fill('20');
  await expect(page.getByTestId('inv-subtotal')).toHaveText('1,319.88');
  await expect(page.getByTestId('inv-discount')).toHaveText('-131.99');
  await expect(page.getByTestId('inv-tax')).toHaveText('237.58');
  await expect(page.getByTestId('inv-total')).toHaveText('1,425.47');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download PDF invoice' }).click()]);
  expect(dl.suggestedFilename()).toBe('invoice-INV-001.pdf');
  expect(readFileSync((await dl.path())!).subarray(0, 5).toString()).toBe('%PDF-');
  await page.getByLabel('Description 1').fill('Дизайн');
  await page.getByRole('button', { name: 'Download PDF invoice' }).click();
  await expect(page.locator('.error')).toContainText('cannot be drawn in the PDF');
  await page.getByLabel('Description 1').fill('Website design');
  await page.getByLabel('Qty 2').fill('-1');
  await expect(page.locator('.error')).toContainText('Line 2: the quantity');
  await page.getByLabel('Qty 2').fill('12');
  await page.getByRole('button', { name: 'Remove line 2' }).click();
  await expect(page.getByTestId('inv-subtotal')).toHaveText('1,200.00');
});
