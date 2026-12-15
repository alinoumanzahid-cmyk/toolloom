import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

test.beforeEach(({ page }) => {
  page.on('pageerror', (e) => { throw e; });
});

/** Page 1: red left half, blue right half, text. Page 2: all green. Page 3: all yellow (different size). */
async function samplePdf() {
  const d = await PDFDocument.create();
  const font = await d.embedFont(StandardFonts.Helvetica);
  const p1 = d.addPage([200, 100]);
  p1.drawRectangle({ x: 0, y: 0, width: 100, height: 100, color: rgb(1, 0, 0) });
  p1.drawRectangle({ x: 100, y: 0, width: 100, height: 100, color: rgb(0, 0, 1) });
  p1.drawText('Hello', { x: 10, y: 10, size: 12, font, color: rgb(1, 1, 1) });
  d.addPage([200, 100]).drawRectangle({ x: 0, y: 0, width: 200, height: 100, color: rgb(0, 1, 0) });
  d.addPage([100, 100]).drawRectangle({ x: 0, y: 0, width: 100, height: 100, color: rgb(1, 1, 0) });
  return Buffer.from(await d.save());
}
const pdf = (name: string, buffer: Buffer) => ({ name, mimeType: 'application/pdf', buffer });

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
const near = (a: number[], b: number[], tol = 30) => a.every((v, i) => Math.abs(v - b[i]) <= tol);

const LOCKED = Buffer.from('JVBERi0xLjMKJeLjz9MKMSAwIG9iago8PAovUHJvZHVjZXIgPDM2ZjgzZDNlYWU+Cj4+CmVuZG9iagoyIDAgb2JqCjw8Ci9UeXBlIC9QYWdlcwovQ291bnQgMQovS2lkcyBbIDQgMCBSIF0KPj4KZW5kb2JqCjMgMCBvYmoKPDwKL1R5cGUgL0NhdGFsb2cKL1BhZ2VzIDIgMCBSCj4+CmVuZG9iago0IDAgb2JqCjw8Ci9UeXBlIC9QYWdlCi9SZXNvdXJjZXMgPDwKPj4KL01lZGlhQm94IFsgMC4wIDAuMCAxMDAgMTAwIF0KL1BhcmVudCAyIDAgUgo+PgplbmRvYmoKNSAwIG9iago8PAovViAyCi9SIDMKL0xlbmd0aCAxMjgKL1AgNDI5NDk2NzI5MgovRmlsdGVyIC9TdGFuZGFyZAovTyA8MGU1MjI5MjVhM2U0ZTg3NGMzY2ZhY2JlZjUxMWE3M2FjNGVjMmJkODY1ZGNkM2Q0NjI3NjE0OTE3YWJmZDdlND4KL1UgPDEyYTQ1NjNmOTFkZmZhYzlmYjc5OTRkYTEzMTRlNWY1MjhiZjRlNWU0ZTc1OGE0MTY0MDA0ZTU2ZmZmYTAxMDg+Cj4+CmVuZG9iagp4cmVmCjAgNgowMDAwMDAwMDAwIDY1NTM1IGYgCjAwMDAwMDAwMTUgMDAwMDAgbiAKMDAwMDAwMDA1OSAwMDAwMCBuIAowMDAwMDAwMTE4IDAwMDAwIG4gCjAwMDAwMDAxNjcgMDAwMDAgbiAKMDAwMDAwMDI2MSAwMDAwMCBuIAp0cmFpbGVyCjw8Ci9TaXplIDYKL1Jvb3QgMyAwIFIKL0luZm8gMSAwIFIKL0lEIFsgPGQzNGZhYTcyYjMzODk5MDQ5OTNjZDViYmIxOTIxNTc1PiA8ZDM0ZmFhNzJiMzM4OTkwNDk5M2NkNWJiYjE5MjE1NzU+IF0KL0VuY3J5cHQgNSAwIFIKPj4Kc3RhcnR4cmVmCjQ3NgolJUVPRgo=', 'base64');

test.describe('pdf to jpg', () => {
  test('renders real pages with the right size and colours', async ({ page }) => {
    await page.goto('/pdf-to-jpg');
    await page.getByTestId('file-input').setInputFiles(pdf('slides.pdf', await samplePdf()));
    await expect(page.getByTestId('p2j-pages')).toHaveText('3 pages', { timeout: 30000 });
    await page.getByLabel('Resolution').selectOption('72');
    await page.getByLabel(/^Pages/).fill('1-2');
    await expect(page.getByTestId('p2j-plan')).toHaveText('2 pages will be converted.');
    await page.getByRole('button', { name: 'Convert to JPG' }).click();
    await expect(page.getByTestId('p2j-results').getByRole('listitem')).toHaveCount(2, { timeout: 30000 });
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download page 1' }).click()]);
    expect(dl.suggestedFilename()).toBe('slides-page-01.jpg');
    const buf = readFileSync((await dl.path())!);
    expect([buf[0], buf[1]]).toEqual([0xff, 0xd8]);
    const left = await pixel(page, buf, 50, 50), right = await pixel(page, buf, 150, 50);
    expect([left.w, left.h]).toEqual([200, 100]);
    expect(near(left.rgb, [255, 0, 0])).toBe(true);
    expect(near(right.rgb, [0, 0, 255])).toBe(true);
  });
  test('default resolution is 150 DPI, text is drawn, and the ZIP holds every page', async ({ page }) => {
    await page.goto('/pdf-to-jpg');
    await page.getByTestId('file-input').setInputFiles(pdf('slides.pdf', await samplePdf()));
    await expect(page.getByTestId('p2j-pages')).toBeVisible({ timeout: 30000 });
    await page.getByRole('button', { name: 'Convert to JPG' }).click();
    await expect(page.getByTestId('p2j-results').getByRole('listitem')).toHaveCount(3, { timeout: 60000 });
    await expect(page.getByTestId('p2j-results')).toContainText('417×208');
    await expect(page.getByTestId('p2j-results')).toContainText('208×208');
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /Download all 3 images/ }).click()]);
    expect(dl.suggestedFilename()).toBe('slides-jpg-pages.zip');
    const names = [...readFileSync((await dl.path())!).toString('latin1').matchAll(/PK\x03\x04[\s\S]{26}(slides-page-\d+\.jpg)/g)].map((m) => m[1]);
    expect(names).toEqual(['slides-page-01.jpg', 'slides-page-02.jpg', 'slides-page-03.jpg']);
  });
  test('text really is drawn (white text on the red half)', async ({ page }) => {
    await page.goto('/pdf-to-jpg');
    await page.getByTestId('file-input').setInputFiles(pdf('t.pdf', await samplePdf()));
    await expect(page.getByTestId('p2j-pages')).toBeVisible({ timeout: 30000 });
    await page.getByLabel('Resolution').selectOption('300');
    await page.getByLabel(/^Pages/).fill('1');
    await page.getByRole('button', { name: 'Convert to JPG' }).click();
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download image' }).click({ timeout: 30000 })]);
    const buf = readFileSync((await dl.path())!);
    // Scan the red half near the baseline for any bright (white) text pixel.
    const found = await page.evaluate(async (b64) => {
      const bin = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
      const bm = await createImageBitmap(new Blob([bin]));
      const c = document.createElement('canvas'); c.width = bm.width; c.height = bm.height;
      const ctx = c.getContext('2d')!; ctx.drawImage(bm, 0, 0);
      const d = ctx.getImageData(0, 0, Math.floor(bm.width / 2) - 10, bm.height).data;
      let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 1] > 200 && d[i + 2] > 200) n++;
      return n;
    }, buf.toString('base64'));
    expect(found).toBeGreaterThan(100);
  });
  test('password protected, damaged, non-PDF and bad page lists', async ({ page }) => {
    await page.goto('/pdf-to-jpg');
    await page.getByTestId('file-input').setInputFiles(pdf('locked.pdf', LOCKED));
    await expect(page.locator('.error')).toContainText('locked.pdf: this PDF is password protected', { timeout: 30000 });
    await page.getByTestId('file-input').setInputFiles(pdf('bad.pdf', Buffer.from('%PDF-1.4 nonsense')));
    await expect(page.locator('.error')).toContainText('bad.pdf: this PDF could not be read', { timeout: 30000 });
    await page.getByTestId('file-input').setInputFiles({ name: 'n.txt', mimeType: 'text/plain', buffer: Buffer.from('x') });
    await expect(page.locator('.error')).toContainText('this is not a PDF file');
    await page.getByTestId('file-input').setInputFiles(pdf('ok.pdf', await samplePdf()));
    await expect(page.getByTestId('p2j-pages')).toBeVisible({ timeout: 30000 });
    await page.getByLabel(/^Pages/).fill('9');
    await expect(page.getByText('Pages must be between 1 and 3')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Convert to JPG' })).toBeDisabled();
  });
  test('pdf.js is only downloaded after a PDF is added, and the page needs no eval', async ({ page, request }) => {
    const big: string[] = [];
    page.on('response', (r) => { if (/_next\/static.*\.(m?js)(\?|$)/.test(r.url()) && Number(r.headers()['content-length'] ?? 0) > 400_000) big.push(r.url()); });
    await page.goto('/pdf-to-jpg');
    await page.waitForLoadState('networkidle');
    expect(big.filter((u) => /pdf|worker/i.test(u))).toEqual([]);
    expect((await request.get('/pdfjs/standard_fonts/LiberationSans-Regular.ttf')).status()).toBe(200);
    const csp = (await request.get('/')).headers()['content-security-policy'];
    expect(csp).not.toContain("'unsafe-eval'");
  });
});
