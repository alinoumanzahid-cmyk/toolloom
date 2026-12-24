import { expect, test } from '@playwright/test';
import { readFileSync, writeFileSync } from 'node:fs';
import { PDFDocument } from 'pdf-lib';

test.beforeEach(({ page }) => {
  page.on('pageerror', (e) => { throw e; });
});

const RATES = {
  result: 'success', provider: 'https://www.exchangerate-api.com', base_code: 'USD',
  time_last_update_utc: 'Tue, 15 Dec 2026 00:02:31 +0000',
  rates: Object.fromEntries(['USD', 'EUR', 'GBP', 'PKR', 'INR', 'AED', 'SAR', 'CAD', 'AUD', 'JPY', 'CNY', 'CHF', 'TRY', 'BDT', 'AFN', 'ALL', 'AMD', 'ANG', 'AOA', 'ARS', 'AWG'].map((c, i) => [c, c === 'USD' ? 1 : c === 'PKR' ? 280 : c === 'EUR' ? 0.5 : i + 1])),
};

test.describe('currency converter', () => {
  test('converts, swaps and shows when rates were updated', async ({ page }) => {
    await page.route('https://open.er-api.com/**', (r) => r.fulfill({ json: RATES, headers: { 'access-control-allow-origin': '*' } }));
    await page.goto('/currency-converter');
    await expect(page.getByTestId('fx-result')).toContainText('100 USD = 28,000 PKR');
    await expect(page.getByTestId('fx-rate')).toHaveText('1 USD = 280 PKR');
    await expect(page.getByTestId('fx-updated')).toContainText('Tue, 15 Dec 2026 00:02:31');
    await expect(page.getByRole('link', { name: 'Rates By Exchange Rate API' })).toHaveAttribute('href', 'https://www.exchangerate-api.com');
    await page.getByRole('button', { name: 'Swap currencies' }).click();
    await expect(page.getByTestId('fx-result')).toContainText('100 PKR = 0.357143 USD');
    await page.getByLabel('Amount',{exact:true}).fill('');
    await expect(page.getByTestId('fx-result')).toContainText('Enter an amount');
  });
  test('shows a clear message when rates cannot be loaded', async ({ page }) => {
    await page.route('https://open.er-api.com/**', (r) => r.abort());
    await page.goto('/currency-converter');
    await expect(page.locator('.error')).toContainText('could not be loaded');
  });
  test('uses saved rates and says so when the service is down', async ({ page }) => {
    await page.route('https://open.er-api.com/**', (r) => r.fulfill({ json: RATES }));
    await page.goto('/currency-converter');
    await expect(page.getByTestId('fx-result')).toBeVisible();
    await page.evaluate(() => {
      const k = 'toolloom-rates-v1';
      const t = JSON.parse(localStorage.getItem(k)!);
      t.fetchedAt = Date.now() - 24 * 3600 * 1000;
      localStorage.setItem(k, JSON.stringify(t));
    });
    await page.unroute('https://open.er-api.com/**');
    await page.route('https://open.er-api.com/**', (r) => r.fulfill({ status: 500, body: 'x' }));
    await page.reload();
    await expect(page.getByTestId('fx-updated')).toContainText('Saved rates from your last visit');
  });
  test('the privacy policy and CSP mention the rate service', async ({ page, request }) => {
    const csp = (await request.get('/')).headers()['content-security-policy'];
    expect(csp).toContain('connect-src \'self\' https://open.er-api.com');
    await page.goto('/privacy');
    await expect(page.getByRole('heading', { name: 'Exchange rates' })).toBeVisible();
  });
});


test.describe('pdf compressor', () => {
  test('makes a PDF with big photos smaller and keeps the pages', async ({ page }, info) => {
    // Build a PDF with a large noisy JPEG made in the browser, so there is something to shrink.
    await page.goto('/pdf-compressor');
    const bytes = await page.evaluate(async () => {
      const c = document.createElement('canvas');
      c.width = 1600; c.height = 1200;
      const x = c.getContext('2d')!;
      for (let i = 0; i < 4000; i++) { x.fillStyle = `hsl(${(i * 37) % 360} 70% 50%)`; x.fillRect((i * 97) % 1600, (i * 53) % 1200, 40, 40); }
      const blob: Blob = await new Promise((r) => c.toBlob((b) => r(b!), 'image/jpeg', 0.97));
      return Array.from(new Uint8Array(await blob.arrayBuffer()));
    });
    const d = await PDFDocument.create();
    const img = await d.embedJpg(Buffer.from(bytes));
    for (let i = 0; i < 2; i++) d.addPage([400, 300]).drawImage(img, { x: 0, y: 0, width: 400, height: 300 });
    const input = Buffer.from(await d.save());
    await page.getByTestId('file-input').setInputFiles({ name: 'photos.pdf', mimeType: 'application/pdf', buffer: input });
    await page.getByRole('radio', { name: /Strong/ }).check();
    await page.getByRole('button', { name: 'Compress PDF' }).click();
    await expect(page.getByTestId('pc-saved')).toBeVisible();
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download compressed PDF' }).click()]);
    expect(dl.suggestedFilename()).toBe('photos-compressed.pdf');
    const out = readFileSync((await dl.path())!);
    expect(out.length).toBeLessThan(input.length * 0.8);
    expect((await PDFDocument.load(out)).getPageCount()).toBe(2);
    writeFileSync(info.outputPath('compressed.pdf'), out);
  });
  test('says honestly when a PDF cannot get smaller', async ({ page }) => {
    await page.goto('/pdf-compressor');
    const d = await PDFDocument.create();
    d.addPage([200, 200]);
    await page.getByTestId('file-input').setInputFiles({ name: 'text.pdf', mimeType: 'application/pdf', buffer: Buffer.from(await d.save()) });
    await page.getByRole('button', { name: 'Compress PDF' }).click();
    await expect(page.getByTestId('pc-nosave')).toContainText('could not be made smaller');
    await expect(page.getByTestId('pc-nosave')).toContainText('no pictures');
  });
  test('rejects a non-PDF', async ({ page }) => {
    await page.goto('/pdf-compressor');
    await page.getByTestId('file-input').setInputFiles({ name: 'n.txt', mimeType: 'text/plain', buffer: Buffer.from('x') });
    await expect(page.locator('.error')).toBeVisible();
  });
});
