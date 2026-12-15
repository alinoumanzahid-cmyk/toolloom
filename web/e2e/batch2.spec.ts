import { expect, test } from '@playwright/test';

test.beforeEach(({ page }) => {
  page.on('pageerror', (e) => { throw e; });
});

test.describe('unit converter', () => {
  test('default miles to kilometres, swap and category change', async ({ page }) => {
    await page.goto('/unit-converter');
    await expect(page.getByTestId('unit-result')).toContainText('1.609344');
    await page.getByRole('button', { name: 'Swap units' }).click();
    await expect(page.getByTestId('unit-result')).toContainText('0.6213711922');
    await page.getByLabel(/^Category/).selectOption('temperature');
    await page.getByLabel(/^Value/).fill('100');
    await expect(page.getByTestId('unit-result')).toContainText('212');
    await page.getByLabel(/^Value/).fill('');
    await expect(page.getByTestId('unit-result')).toContainText('Enter a value');
  });
  test('US and UK gallons differ', async ({ page }) => {
    await page.goto('/unit-converter');
    await page.getByLabel(/^Category/).selectOption('volume');
    await page.getByLabel(/^Value/).fill('1');
    await page.getByLabel(/^From/).selectOption('gal');
    await page.getByLabel(/^To(?!ol)/).selectOption('l');
    await expect(page.getByTestId('unit-result')).toContainText('3.785411784');
    await page.getByLabel(/^From/).selectOption('ukgal');
    await expect(page.getByTestId('unit-result')).toContainText('4.54609');
  });
});

test.describe('case converter', () => {
  test('converts between styles', async ({ page }) => {
    await page.goto('/case-converter');
    await page.getByLabel('Your text').fill('the quick brown fox');
    await expect(page.getByTestId('case-out')).toHaveValue('The Quick Brown Fox');
    await page.getByRole('button', { name: 'UPPER CASE' }).click();
    await expect(page.getByTestId('case-out')).toHaveValue('THE QUICK BROWN FOX');
    await page.getByRole('button', { name: 'camelCase' }).click();
    await expect(page.getByTestId('case-out')).toHaveValue('theQuickBrownFox');
    await page.getByRole('button', { name: 'kebab-case' }).click();
    await expect(page.getByTestId('case-out')).toHaveValue('the-quick-brown-fox');
    await page.getByRole('button', { name: 'Clear' }).click();
    await expect(page.getByTestId('case-out')).toHaveValue('');
  });
});

test.describe('password generator', () => {
  test('generates with the chosen length and types', async ({ page }) => {
    await page.goto('/password-generator');
    await page.getByRole('button', { name: 'Generate' }).click();
    const out = page.getByTestId('pw-out');
    await expect(out).toHaveValue(/^.{16}$/);
    await page.getByLabel('Password length').fill('40');
    await expect(page.getByTestId('pw-length')).toHaveText('40');
    await expect(out).toHaveValue(/^.{40}$/);
    await expect(page.getByTestId('pw-strength')).toHaveText('Strong');
    for (const l of ['Uppercase (A-Z)', 'Lowercase (a-z)', 'Symbols (!@#$…)']) await page.getByLabel(l).uncheck();
    await expect(out).toHaveValue(/^[0-9]{40}$/);
    await page.getByLabel('Numbers (0-9)').uncheck();
    await expect(page.getByText('Choose at least one type')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Generate' })).toBeDisabled();
  });
  test('each click gives a new password', async ({ page }) => {
    await page.goto('/password-generator');
    const out = page.getByTestId('pw-out');
    await page.getByRole('button', { name: 'Generate' }).click();
    const a = await out.inputValue();
    await page.getByRole('button', { name: 'Generate' }).click();
    expect(await out.inputValue()).not.toBe(a);
  });
});
