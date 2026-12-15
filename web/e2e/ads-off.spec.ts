import { expect, test } from '@playwright/test';

// Default configuration (no ad variables): nothing from Google may load and no ad space is shown.
test('ads are fully off by default', async ({ page, request }) => {
  const googleRequests: string[] = [];
  page.on('request', (r) => {
    if (/google|doubleclick|adtrafficquality/.test(new URL(r.url()).hostname)) googleRequests.push(r.url());
  });
  await page.goto('/image-compressor');
  await page.waitForLoadState('networkidle');
  expect(googleRequests).toEqual([]);
  await expect(page.locator('.ad-slot')).toHaveCount(0);
  await expect(page.locator('script[src*="googlesyndication"]')).toHaveCount(0);
  expect((await request.get('/ads.txt')).status()).toBe(404);
  const csp = (await request.get('/')).headers()['content-security-policy'];
  expect(csp).not.toContain('googlesyndication');
  expect(csp).toContain("frame-src 'none'");
});
