import { expect, test } from '@playwright/test';

test.beforeEach(({ page }) => {
  page.on('pageerror', (e) => { throw e; });
});

test.describe('countdown calculator', () => {
  test('counts down to a future date and then counts since', async ({ page }) => {
    await page.clock.setFixedTime(new Date(2026, 11, 15, 10, 0, 0));
    await page.goto('/countdown-calculator');
    await page.getByLabel(/^Event name/).fill('Holiday');
    await page.locator('input[type=datetime-local]').fill('2026-12-25T10:00');
    await expect(page.getByTestId('cd-heading')).toHaveText('Time until Holiday');
    await expect(page.getByTestId('cd-days')).toHaveText('10');
    await expect(page.getByTestId('cd-hours')).toHaveText('0');
    await page.locator('input[type=datetime-local]').fill('2026-12-12T07:30');
    await expect(page.getByTestId('cd-heading')).toHaveText('Time since Holiday');
    await expect(page.getByTestId('cd-days')).toHaveText('3');
    await expect(page.getByTestId('cd-hours')).toHaveText('2');
    await expect(page.getByTestId('cd-minutes')).toHaveText('30');
  });
  test('ticks every second', async ({ page }) => {
    await page.clock.install({ time: new Date(2026, 11, 15, 10, 0, 0) });
    await page.goto('/countdown-calculator');
    await page.locator('input[type=datetime-local]').fill('2026-12-15T10:05');
    await expect(page.getByTestId('cd-minutes')).toHaveText(/^[45]$/);
    const before = await page.getByTestId('cd-seconds').innerText();
    await page.clock.runFor(5000);
    await expect(page.getByTestId('cd-seconds')).not.toHaveText(before);
  });
});

test.describe('time zone converter', () => {
  test('converts around the world and shows day changes', async ({ page }) => {
    await page.goto('/time-zone-converter');
    await expect(page.getByRole('table')).toHaveCount(0);
    await page.getByLabel('Date', { exact: true }).fill('2026-12-15');
    await page.getByLabel(/^Time(?! zone)/).fill('09:00');
    await page.getByLabel(/^Time zone/).selectOption('America/New_York');
    await expect(page.getByTestId('tz-Asia-Karachi')).toContainText('19:00');
    await expect(page.getByTestId('tz-Asia-Karachi')).toContainText('UTC+05:00');
    await expect(page.getByTestId('tz-Pacific-Auckland')).toContainText('03:00');
    await expect(page.getByTestId('tz-Pacific-Auckland')).toContainText('(+1 day)');
    await expect(page.getByTestId('tz-America-Los-Angeles')).toContainText('06:00');
  });
  test('summer time and use-my-zone button', async ({ page }) => {
    await page.goto('/time-zone-converter');
    await page.getByLabel('Date', { exact: true }).fill('2026-07-15');
    await page.getByLabel(/^Time(?! zone)/).fill('09:00');
    await page.getByLabel(/^Time zone/).selectOption('America/New_York');
    await expect(page.getByTestId('tz-Europe-London')).toContainText('14:00');
    await page.getByRole('button', { name: 'Use my time zone' }).click();
    await expect(page.getByRole('table')).toBeVisible();
    await page.getByRole('button', { name: 'Use the current time' }).click();
    await expect(page.getByLabel('Date', { exact: true })).not.toHaveValue('');
  });
  test('rejects an impossible date', async ({ page }) => {
    await page.goto('/time-zone-converter');
    await page.getByLabel(/^Time(?! zone)/).fill('09:00');
    await expect(page.getByText('Enter a valid date and time')).toBeVisible();
  });
});

test.describe('text formatter', () => {
  test('cleans spaces and empty lines, dedupes, sorts and joins', async ({ page }) => {
    await page.goto('/text-formatter');
    const out = page.getByTestId('tf-out');
    await page.getByLabel('Your text').fill('  pear   tart \n\n apple\n apple\nZebra ');
    await expect(out).toHaveValue('pear tart\n\napple\napple\nZebra');
    await page.getByLabel(/Remove empty lines/).check();
    await expect(out).toHaveValue('pear tart\napple\napple\nZebra');
    await page.getByLabel(/Remove duplicate lines/).check();
    await page.getByLabel(/Sort lines/).check();
    await expect(out).toHaveValue('apple\npear tart\nZebra');
    await page.getByLabel(/Join all lines/).check();
    await expect(out).toHaveValue('apple pear tart Zebra');
    await page.getByRole('button', { name: 'Clear' }).click();
    await expect(out).toHaveValue('');
  });
});
