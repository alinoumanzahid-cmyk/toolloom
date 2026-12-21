import { expect, test } from '@playwright/test';
import { makeImage } from './helpers';

test.beforeEach(({ page }) => {
  page.on('pageerror', (e) => { throw e; });
});

test.describe('image converter', () => {
  test('PNG to JPG and WebP, with the right file names and notes', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'WebP output is checked in Chrome (Safari cannot encode WebP, Firefox opens the saved file)');
    await page.goto('/image-converter');
    const buf = await makeImage(page, 'image/png', 600, 400);
    await page.getByTestId('file-input').setInputFiles({ name: 'shot.png', mimeType: 'image/png', buffer: buf });
    await expect(page.getByTestId('image-card')).toHaveCount(1);
    await expect(page.locator('.note', { hasText: 'Transparent areas become white' })).toBeVisible(); // default target is JPG
    let [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download', exact: true }).first().click()]);
    expect(dl.suggestedFilename()).toBe('shot.jpg');

    await page.getByRole('tab', { name: 'Convert to WebP' }).click();
    await expect(page.getByText('WebP', { exact: false }).first()).toBeVisible();
    await expect.poll(async () => (await page.getByTestId('image-card').innerText()).includes('→ WebP')).toBe(true);
    [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download', exact: true }).first().click()]);
    expect(dl.suggestedFilename()).toBe('shot.webp');
  });

  test('JPG to PNG warns about size, batch gives a ZIP', async ({ page }) => {
    await page.goto('/image-converter');
    await page.getByRole('tab', { name: 'Convert to PNG' }).click();
    await page.getByTestId('file-input').setInputFiles([
      { name: 'a.jpg', mimeType: 'image/jpeg', buffer: await makeImage(page, 'image/jpeg', 400, 300) },
      { name: 'b.webp', mimeType: 'image/webp', buffer: await makeImage(page, 'image/webp', 400, 300) },
    ]);
    await expect(page.locator('.note', { hasText: 'PNG is lossless' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Download all (ZIP)' })).toBeEnabled();
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download all (ZIP)' }).click()]);
    expect(dl.suggestedFilename()).toBe('converted-images.zip');
  });
});

test.describe('percentage calculator', () => {
  const card = (page: import('@playwright/test').Page, title: string) => page.getByRole('region', { name: title });

  test('all four calculations', async ({ page }) => {
    await page.goto('/percentage-calculator');
    let c = card(page, 'What is X% of Y?');
    await c.getByLabel('Percent (%)').fill('15');
    await c.getByLabel('Of the number').fill('200');
    await expect(c.getByTestId('result')).toHaveText('30');

    c = card(page, 'X is what percent of Y?');
    await c.getByLabel('Number (X)').fill('1');
    await c.getByLabel('Total (Y)').fill('3');
    await expect(c.getByTestId('result')).toHaveText('33.3333%');

    c = card(page, 'Percentage change from X to Y');
    await c.getByLabel('Old value (X)').fill('80');
    await c.getByLabel('New value (Y)').fill('60');
    await expect(c.getByTestId('result')).toHaveText('-25%');

    c = card(page, 'Increase or decrease a number by a percent');
    await c.getByLabel('Percent (%)').fill('15');
    await c.getByLabel('Number').fill('200');
    await expect(c.getByTestId('result')).toHaveText('230');
    await c.getByLabel('Direction').selectOption('decrease');
    await expect(c.getByTestId('result')).toHaveText('170');
  });

  test('explains impossible calculations instead of showing nonsense', async ({ page }) => {
    await page.goto('/percentage-calculator');
    let c = card(page, 'X is what percent of Y?');
    await c.getByLabel('Number (X)').fill('5');
    await c.getByLabel('Total (Y)').fill('0');
    await expect(c.getByText('Cannot divide by zero.')).toBeVisible();
    c = card(page, 'Percentage change from X to Y');
    await c.getByLabel('Old value (X)').fill('0');
    await c.getByLabel('New value (Y)').fill('10');
    await expect(c.getByText(/cannot be shown as a percentage/)).toBeVisible();
  });
});

test.describe('word counter', () => {
  test('counts live and clears', async ({ page }) => {
    await page.goto('/word-counter');
    await expect(page.getByTestId('stat-words')).toHaveText('0');
    await page.getByLabel('Your text').fill('Hello world. How are you?\n\nNew paragraph here.');
    await expect(page.getByTestId('stat-words')).toHaveText('8');
    await expect(page.getByTestId('stat-sentences')).toHaveText('3');
    await expect(page.getByTestId('stat-paragraphs')).toHaveText('2');
    await expect(page.getByTestId('stat-reading-time')).toHaveText('under 1 min');
    await page.getByRole('button', { name: 'Clear' }).click();
    await expect(page.getByTestId('stat-words')).toHaveText('0');
    await expect(page.getByLabel('Your text')).toHaveValue('');
  });

  test('handles a large paste without freezing', async ({ page }) => {
    await page.goto('/word-counter');
    const big = 'lorem ipsum dolor sit amet. '.repeat(20000);
    await page.getByLabel('Your text').fill(big);
    await expect(page.getByTestId('stat-words')).toHaveText('100000');
  });
});
