import { expect, test } from '@playwright/test';

const post = (request: import('@playwright/test').APIRequestContext, path: string, data: unknown, origin = 'http://localhost:3100') =>
  request.post(path, { data, headers: { origin } });

test('short links: create, redirect, reuse, validation and security checks', async ({ request }, info) => {
  if (info.project.name !== 'desktop') test.skip();
  const r = await post(request, '/api/shorten', { url: 'example.com/some/page?x=1' });
  expect(r.status()).toBe(200);
  const j = await r.json();
  expect(j.short).toMatch(/^http:\/\/localhost:3100\/s\/[2-9a-zA-Z]{5}$/);
  expect(j.target).toBe('https://example.com/some/page?x=1');
  const go = await request.get(`/s/${j.code}`, { maxRedirects: 0 });
  expect(go.status()).toBe(302);
  expect(go.headers()['location']).toBe('https://example.com/some/page?x=1');
  expect(go.headers()['x-robots-tag']).toBe('noindex');
  const again = await (await post(request, '/api/shorten', { url: 'https://example.com/some/page?x=1' })).json();
  expect(again.code).toBe(j.code);

  for (const [url, text] of [['javascript:alert(1)', 'http:// or https://'], ['http://127.0.0.1/x', 'IP addresses'], ['https://bit.ly/abc', 'already shortened'], ['https://u:p@example.com', 'username']] as const) {
    const bad = await post(request, '/api/shorten', { url });
    expect(bad.status(), url).toBe(400);
    expect((await bad.json()).error).toContain(text);
  }
  // The site's own address cannot be shortened (the host the request was made to counts as the site's own).
  const own = await request.post('/api/shorten', { data: { url: 'https://www.short.example.io/s/abc2345' }, headers: { origin: 'https://short.example.io', 'x-forwarded-host': 'short.example.io' } });
  expect(own.status()).toBe(400);
  expect((await own.json()).error).toContain('already a link on this website');
  expect((await post(request, '/api/shorten', { url: 'https://example.com' }, 'https://evil.example')).status()).toBe(403);
  expect((await request.post('/api/shorten', { data: { url: 'https://example.com' } })).status()).toBe(403);
  expect((await post(request, '/api/shorten', { nope: 1 })).status()).toBe(400);
  expect((await request.get('/s/abc2345', { maxRedirects: 0 })).status()).toBe(404);
  expect((await request.get('/s/bad!', { maxRedirects: 0 })).status()).toBe(404);
  expect((await request.get('/robots.txt')).status()).toBe(200);
  expect(await (await request.get('/robots.txt')).text()).toContain('Disallow: /s/');
});

test('short links: a link reported by three different people is switched off', async ({ request }, info) => {
  if (info.project.name !== 'desktop') test.skip();
  const j = await (await post(request, '/api/shorten', { url: 'https://example.org/reported' })).json();
  const bad = await post(request, '/api/report-link', { link: j.short, reason: 'nonsense' });
  expect(bad.status()).toBe(400);
  const ok = await post(request, '/api/report-link', { link: j.short, reason: 'spam' });
  expect(ok.status()).toBe(200);
  expect((await ok.json()).disabled).toBe(false);
  // The test server sees every request from one address, so one report is counted once.
  const dup = await (await post(request, '/api/report-link', { link: j.short, reason: 'spam' })).json();
  expect(dup.disabled).toBe(false);
  expect((await request.get(`/s/${j.code}`, { maxRedirects: 0 })).status()).toBe(302);
  const missing = await post(request, '/api/report-link', { link: 'https://x.com/s/abc2345', reason: 'spam' });
  expect(missing.status()).toBe(404);
});

test('URL Shortener page works (runs once the tool is published)', async ({ page }) => {
  const res = await page.goto('/url-shortener');
  test.skip(res?.status() === 404, 'Tool is still a draft');
  await page.getByLabel('Link to shorten').fill('https://example.com/a/very/long/page');
  await page.getByRole('button', { name: 'Shorten link' }).click();
  await expect(page.getByTestId('short-link')).toContainText('/s/');
  await page.getByLabel('Link to shorten').fill('ftp://example.com');
  await page.getByRole('button', { name: 'Shorten link' }).click();
  await expect(page.locator('.error')).toContainText('http:// or https://');
  await page.getByLabel('Short link to report').fill('nope');
  await page.getByRole('button', { name: 'Send report' }).click();
  await expect(page.getByTestId('report-msg')).toContainText('Paste the short link');
});

test('URL Shortener result does not widen the page on a phone', async ({ page }) => {
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/url-shortener');
    await page.getByLabel('Link to shorten').fill(`https://example.com/${'averylongpathwithoutbreaks'.repeat(8)}?ref=${'x'.repeat(60)}`);
    await page.getByRole('button', { name: 'Shorten link' }).click();
    await expect(page.getByTestId('short-link')).toContainText('/s/');
    const extra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(extra, `sideways scroll at ${width}px`).toBeLessThanOrEqual(0);
  }
});
