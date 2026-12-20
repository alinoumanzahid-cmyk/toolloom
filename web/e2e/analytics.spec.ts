import { expect, test } from '@playwright/test';

// Runs only when the site is built with NEXT_PUBLIC_GA_ID, e.g.
//   NEXT_PUBLIC_GA_ID=G-TEST123456 npx playwright test e2e/analytics.spec.ts
test.skip(!process.env.NEXT_PUBLIC_GA_ID, 'analytics is not configured in this build');

test('nothing from Google loads until the visitor accepts', async ({ page }) => {
  const google: string[] = [];
  await page.route(/googletagmanager|google-analytics/, (route) => { google.push(route.request().url()); return route.fulfill({ status: 200, contentType: 'application/javascript', body: '' }); });
  await page.goto('/');
  await expect(page.getByRole('region', { name: 'Cookie consent' })).toBeVisible();
  await page.waitForTimeout(1500);
  expect(google).toHaveLength(0);
  await page.getByRole('button', { name: 'Accept' }).click();
  await expect(page.getByRole('region', { name: 'Cookie consent' })).toBeHidden();
  await expect.poll(() => google.length).toBeGreaterThan(0);
  // The choice is remembered on the next page.
  await page.goto('/about');
  await expect(page.getByRole('region', { name: 'Cookie consent' })).toBeHidden();
});

test('declining loads nothing and can be changed later', async ({ page }) => {
  const google: string[] = [];
  await page.route(/googletagmanager|google-analytics/, (route) => { google.push(route.request().url()); return route.fulfill({ status: 200, contentType: 'application/javascript', body: '' }); });
  await page.goto('/');
  await page.getByRole('button', { name: 'Decline' }).click();
  await expect(page.getByRole('region', { name: 'Cookie consent' })).toBeHidden();
  await page.reload();
  await page.waitForTimeout(1500);
  expect(google).toHaveLength(0);
  await expect(page.getByRole('region', { name: 'Cookie consent' })).toBeHidden();
  await page.getByRole('button', { name: 'Privacy settings' }).click();
  await expect(page.getByRole('region', { name: 'Cookie consent' })).toBeVisible();
});

test('privacy policy describes analytics', async ({ page }) => {
  await page.goto('/privacy');
  await expect(page.getByText('we use Google Analytics')).toBeVisible();
});
