import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { PDFDocument, PDFName, PDFDict, degrees } from 'pdf-lib';

test.beforeEach(({ page }) => {
  page.on('pageerror', (e) => { throw e; });
});

/** Page i (1-based) is 100 + i points wide, so pages can be told apart. */
async function sample(pages: number, setup?: (d: PDFDocument) => void) {
  const d = await PDFDocument.create();
  for (let i = 1; i <= pages; i++) d.addPage([100 + i, 200]);
  setup?.(d);
  return Buffer.from(await d.save());
}
const pdf = (name: string, buffer: Buffer) => ({ name, mimeType: 'application/pdf', buffer });
const open = async (path: string) => PDFDocument.load(readFileSync(path));
const dlBtn = (page: import('@playwright/test').Page, name: string) => Promise.all([page.waitForEvent('download'), page.getByRole('button', { name }).click()]);

test.describe('pdf rotator', () => {
  test('turns only the chosen pages', async ({ page }) => {
    await page.goto('/pdf-rotator');
    await page.getByTestId('file-input').setInputFiles(pdf('scan.pdf', await sample(3)));
    await expect(page.getByTestId('rot-pages')).toHaveText('3 pages');
    await expect(page.getByTestId('rot-plan')).toContainText('All 3 pages will be turned 90° right');
    await page.getByLabel(/^Pages/).fill('2');
    await expect(page.getByTestId('rot-plan')).toContainText('1 page: 2 will be turned 90° right');
    const [dl] = await dlBtn(page, 'Rotate and download');
    expect(dl.suggestedFilename()).toBe('scan-rotated.pdf');
    const out = await open((await dl.path())!);
    expect(out.getPages().map((p) => p.getRotation().angle)).toEqual([0, 90, 0]);
    expect(out.getPages().map((p) => p.getWidth())).toEqual([101, 102, 103]);
  });
  test('turns from the current rotation, left turn and 180', async ({ page }) => {
    await page.goto('/pdf-rotator');
    await page.getByTestId('file-input').setInputFiles(pdf('a.pdf', await sample(2, (d) => d.getPage(0).setRotation(degrees(90)))));
    await page.getByRole('radio', { name: /Turn left/ }).check();
    let [dl] = await dlBtn(page, 'Rotate and download');
    expect((await open((await dl.path())!)).getPages().map((p) => p.getRotation().angle)).toEqual([0, 270]);
    await page.getByRole('radio', { name: /180/ }).check();
    [dl] = await dlBtn(page, 'Rotate and download');
    expect((await open((await dl.path())!)).getPages().map((p) => p.getRotation().angle)).toEqual([270, 180]);
  });
  test('validates the page list', async ({ page }) => {
    await page.goto('/pdf-rotator');
    await page.getByTestId('file-input').setInputFiles(pdf('a.pdf', await sample(2)));
    await page.getByLabel(/^Pages/).fill('5');
    await expect(page.getByText('Pages must be between 1 and 2')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Rotate and download' })).toBeDisabled();
  });
});

test.describe('pdf page deleter', () => {
  test('removes the pages typed and keeps the order', async ({ page }) => {
    await page.goto('/pdf-page-deleter');
    await page.getByTestId('file-input').setInputFiles(pdf('report.pdf', await sample(5)));
    await expect(page.getByRole('radio')).toHaveCount(0);
    await page.getByLabel(/^Pages to delete/).fill('2, 4');
    await expect(page.getByTestId('extract-plan')).toContainText('3 pages: 1, 3, 5');
    const [dl] = await dlBtn(page, 'Create PDF');
    expect(dl.suggestedFilename()).toBe('report-pages-deleted.pdf');
    expect((await open((await dl.path())!)).getPages().map((p) => p.getWidth())).toEqual([101, 103, 105]);
  });
  test('refuses to delete everything', async ({ page }) => {
    await page.goto('/pdf-page-deleter');
    await page.getByTestId('file-input').setInputFiles(pdf('a.pdf', await sample(2)));
    await page.getByLabel(/^Pages to delete/).fill('1-2');
    await expect(page.getByText('would delete every page')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Create PDF' })).toBeDisabled();
  });
});

test.describe('pdf watermark', () => {
  test('adds text to the chosen pages only', async ({ page }) => {
    await page.goto('/pdf-watermark');
    const input = await sample(3);
    await page.getByTestId('file-input').setInputFiles(pdf('contract.pdf', input));
    await page.getByLabel('Watermark text').fill('DRAFT');
    await page.getByLabel(/^Pages/).fill('1, 3');
    await expect(page.getByTestId('wm-plan')).toHaveText('The watermark will be added to 2 pages.');
    const [dl] = await dlBtn(page, 'Add watermark and download');
    expect(dl.suggestedFilename()).toBe('contract-watermarked.pdf');
    const out = await open((await dl.path())!);
    const hasFont = (i: number) => {
      const res = out.getPage(i).node.Resources();
      const fonts = res?.get(PDFName.of('Font'));
      return fonts instanceof PDFDict && fonts.keys().length > 0;
    };
    expect([hasFont(0), hasFont(1), hasFont(2)]).toEqual([true, false, true]);
    expect(out.getPageCount()).toBe(3);
  });
  test('explains characters it cannot draw and empty text', async ({ page }) => {
    await page.goto('/pdf-watermark');
    await page.getByTestId('file-input').setInputFiles(pdf('a.pdf', await sample(1)));
    await page.getByLabel('Watermark text').fill('机密');
    await expect(page.locator('.error').filter({ hasText: 'cannot be drawn' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Add watermark and download' })).toBeDisabled();
    await page.getByLabel('Watermark text').fill('');
    await expect(page.locator('.error').filter({ hasText: 'Type the watermark text.' })).toBeVisible();
    await page.getByLabel('Watermark text').fill('Café Ñandú');
    await expect(page.getByTestId('wm-plan')).toBeVisible();
  });
});

test.describe('pdf metadata viewer', () => {
  test('shows the document properties', async ({ page }) => {
    await page.goto('/pdf-metadata-viewer');
    const buf = await sample(2, (d) => {
      d.setTitle('Annual report'); d.setAuthor('A. Writer'); d.setSubject('Money'); d.setKeywords(['year', 'end']);
      d.setCreator('Test suite'); d.setProducer('Test producer');
      d.setCreationDate(new Date(Date.UTC(2024, 0, 15, 9, 5))); d.setModificationDate(new Date(Date.UTC(2025, 11, 31, 23, 59)));
      d.getPage(0).setSize(595.28, 841.89);
    });
    await page.getByTestId('file-input').setInputFiles(pdf('report.pdf', buf));
    await expect(page.getByTestId('meta-title')).toHaveText('Annual report');
    await expect(page.getByTestId('meta-author')).toHaveText('A. Writer');
    await expect(page.getByTestId('meta-keywords')).toHaveText('year end');
    await expect(page.getByTestId('meta-created')).toHaveText('2024-01-15 09:05 UTC');
    await expect(page.getByTestId('meta-modified')).toHaveText('2025-12-31 23:59 UTC');
    await expect(page.getByTestId('meta-pages')).toHaveText('2');
    await expect(page.getByTestId('meta-version')).toHaveText('1.7');
    await expect(page.getByTestId('meta-pageSize')).toHaveText('595 × 842 pt (A4)');
  });
  test('says Not set for empty fields and rejects bad files', async ({ page }) => {
    await page.goto('/pdf-metadata-viewer');
    const d = await PDFDocument.create(); d.addPage([612, 792]);
    d.setTitle(''); d.setAuthor(''); d.setSubject(''); d.setKeywords([]); d.setCreator(''); d.setProducer('');
    const raw = await d.save({ useObjectStreams: false });
    await page.getByTestId('file-input').setInputFiles(pdf('plain.pdf', Buffer.from(raw)));
    await expect(page.getByTestId('meta-author')).toHaveText('Not set');
    await expect(page.getByTestId('meta-pageSize')).toHaveText('612 × 792 pt (Letter)');
    await page.getByRole('button', { name: 'Choose another PDF' }).click();
    await page.getByTestId('file-input').setInputFiles(pdf('bad.pdf', Buffer.from('%PDF-1.4 nonsense')));
    await expect(page.locator('.error')).toContainText('could not be read');
  });
});

test.describe('jpg to pdf', () => {
  test('takes only JPG and makes a one page PDF', async ({ page }) => {
    await page.goto('/jpg-to-pdf');
    const make = (type: string) => page.evaluate(async (t) => {
      const c = document.createElement('canvas'); c.width = 80; c.height = 60;
      const x = c.getContext('2d')!; x.fillStyle = '#336699'; x.fillRect(0, 0, 80, 60);
      const b: Blob = await new Promise((r) => c.toBlob((bb) => r(bb!), t, 0.9));
      return Array.from(new Uint8Array(await b.arrayBuffer()));
    }, type);
    await page.getByTestId('file-input').setInputFiles([
      { name: 'photo.jpg', mimeType: 'image/jpeg', buffer: Buffer.from(await make('image/jpeg')) },
      { name: 'logo.png', mimeType: 'image/png', buffer: Buffer.from(await make('image/png')) },
    ]);
    await expect(page.locator('.error-list')).toContainText('logo.png: this tool takes JPG files.');
    const [dl] = await dlBtn(page, 'Create PDF');
    expect((await open((await dl.path())!)).getPageCount()).toBe(1);
  });
});
