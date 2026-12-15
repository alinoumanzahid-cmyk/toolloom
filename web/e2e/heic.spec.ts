import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

test.beforeEach(({ page }) => {
  page.on('pageerror', (e) => { throw e; });
});

const fixture = (name: string) => readFileSync(`e2e/fixtures/${name}`);

async function pixel(page: Page, file: Buffer, x: number, y: number) {
  return page.evaluate(async ([b64, x, y]) => {
    const bin = Uint8Array.from(atob(b64 as string), (c) => c.charCodeAt(0));
    const bm = await createImageBitmap(new Blob([bin]));
    const c = document.createElement('canvas'); c.width = bm.width; c.height = bm.height;
    const ctx = c.getContext('2d')!; ctx.drawImage(bm, 0, 0);
    const d = ctx.getImageData(x as number, y as number, 1, 1).data;
    return { w: bm.width, h: bm.height, rgb: [d[0], d[1], d[2]] };
  }, [file.toString('base64'), x, y] as const);
}
const near = (a: number[], b: number[], tol = 12) => a.every((v, i) => Math.abs(v - b[i]) <= tol);

test.describe('heic to jpg', () => {
  test('converts a real HEIC file to JPG with the right size and colours', async ({ page }) => {
    await page.goto('/heic-to-jpg');
    await page.getByTestId('file-input').setInputFiles({ name: 'IMG_0001.HEIC', mimeType: 'image/heic', buffer: fixture('test.heic') });
    await expect(page.getByRole('button', { name: 'Download', exact: true }).first()).toBeEnabled({ timeout: 30000 });
    const [dl] = await Promise.all([page.waitForEvent('download'), page.locator('.actions').getByRole('button', { name: 'Download', exact: true }).click()]);
    expect(dl.suggestedFilename()).toBe('IMG_0001.jpg');
    const out = readFileSync((await dl.path())!);
    expect([out[0], out[1]]).toEqual([0xff, 0xd8]);
    const left = await pixel(page, out, 100, 150), right = await pixel(page, out, 300, 150), corner = await pixel(page, out, 20, 15);
    expect([left.w, left.h]).toEqual([400, 300]);
    expect(near(left.rgb, [255, 0, 0])).toBe(true);
    expect(near(right.rgb, [0, 0, 255])).toBe(true);
    expect(near(corner.rgb, [0, 255, 0])).toBe(true);
  });
  test('PNG output and file without extension but HEIC type', async ({ page }) => {
    await page.goto('/heic-to-jpg');
    await page.getByRole('tab', { name: 'Convert to PNG' }).click();
    await page.getByTestId('file-input').setInputFiles({ name: 'photo.heif', mimeType: '', buffer: fixture('rot.heic') });
    const [dl] = await Promise.all([page.waitForEvent('download'), page.locator('.actions').getByRole('button', { name: 'Download', exact: true }).click({ timeout: 30000 })]);
    expect(dl.suggestedFilename()).toBe('photo.png');
    expect(readFileSync((await dl.path())!).subarray(1, 4).toString()).toBe('PNG');
  });
  test('rejects other files and fake HEIC files clearly', async ({ page }) => {
    await page.goto('/heic-to-jpg');
    await page.getByTestId('file-input').setInputFiles([
      { name: 'a.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('x') },
      { name: 'fake.heic', mimeType: 'image/heic', buffer: Buffer.from('this is not a heic photo at all') },
      { name: 'broken.heic', mimeType: 'image/heic', buffer: Buffer.concat([fixture('test.heic').subarray(0, 40), Buffer.alloc(200)]) },
    ]);
    const errors = page.locator('.error-list');
    await expect(errors).toContainText('a.jpg: this tool takes HEIC or HEIF photos.');
    await expect(errors).toContainText('fake.heic: this does not look like a HEIC or HEIF photo.');
    await expect(errors).toContainText('broken.heic: this HEIC file could not be read');
  });
  test('the decoder is only downloaded after a HEIC file is added', async ({ page }) => {
    const big: string[] = [];
    page.on('response', (r) => { if (r.url().includes('/_next/static') && /\.js(\?|$)/.test(r.url()) && Number(r.headers()['content-length'] ?? 0) > 1_000_000) big.push(r.url()); });
    await page.goto('/heic-to-jpg');
    await page.waitForLoadState('networkidle');
    expect(big).toEqual([]);
    await page.getByTestId('file-input').setInputFiles({ name: 'a.heic', mimeType: 'image/heic', buffer: fixture('test.heic') });
    await expect(page.locator('.actions').getByRole('button', { name: 'Download', exact: true })).toBeEnabled({ timeout: 30000 });
  });
  test('CSP allows WebAssembly but not eval', async ({ request }) => {
    const csp = (await request.get('/')).headers()['content-security-policy'];
    expect(csp).toContain("'wasm-unsafe-eval'");
    expect(csp).not.toContain("'unsafe-eval'");
  });
});
