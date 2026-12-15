import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { PDFDocument } from 'pdf-lib';

test.beforeEach(({ page }) => {
  page.on('pageerror', (e) => { throw e; });
});

/** Page i (1-based) is 100 + i points wide, so pages can be told apart. */
async function sample(pages: number) {
  const d = await PDFDocument.create();
  for (let i = 1; i <= pages; i++) d.addPage([100 + i, 200]);
  return Buffer.from(await d.save());
}
const widths = async (path: string) => (await PDFDocument.load(readFileSync(path))).getPages().map((p) => p.getWidth());
const pdf = (name: string, buffer: Buffer) => ({ name, mimeType: 'application/pdf', buffer });
const zipNames = (path: string) => [...readFileSync(path).toString('latin1').matchAll(/PK\x03\x04[\s\S]{26}([\w.\- ()]+?\.pdf)/g)].map((m) => m[1]);

const LOCKED = Buffer.from('JVBERi0xLjMKJeLjz9MKMSAwIG9iago8PAovUHJvZHVjZXIgPDM2ZjgzZDNlYWU+Cj4+CmVuZG9iagoyIDAgb2JqCjw8Ci9UeXBlIC9QYWdlcwovQ291bnQgMQovS2lkcyBbIDQgMCBSIF0KPj4KZW5kb2JqCjMgMCBvYmoKPDwKL1R5cGUgL0NhdGFsb2cKL1BhZ2VzIDIgMCBSCj4+CmVuZG9iago0IDAgb2JqCjw8Ci9UeXBlIC9QYWdlCi9SZXNvdXJjZXMgPDwKPj4KL01lZGlhQm94IFsgMC4wIDAuMCAxMDAgMTAwIF0KL1BhcmVudCAyIDAgUgo+PgplbmRvYmoKNSAwIG9iago8PAovViAyCi9SIDMKL0xlbmd0aCAxMjgKL1AgNDI5NDk2NzI5MgovRmlsdGVyIC9TdGFuZGFyZAovTyA8MGU1MjI5MjVhM2U0ZTg3NGMzY2ZhY2JlZjUxMWE3M2FjNGVjMmJkODY1ZGNkM2Q0NjI3NjE0OTE3YWJmZDdlND4KL1UgPDEyYTQ1NjNmOTFkZmZhYzlmYjc5OTRkYTEzMTRlNWY1MjhiZjRlNWU0ZTc1OGE0MTY0MDA0ZTU2ZmZmYTAxMDg+Cj4+CmVuZG9iagp4cmVmCjAgNgowMDAwMDAwMDAwIDY1NTM1IGYgCjAwMDAwMDAwMTUgMDAwMDAgbiAKMDAwMDAwMDA1OSAwMDAwMCBuIAowMDAwMDAwMTE4IDAwMDAwIG4gCjAwMDAwMDAxNjcgMDAwMDAgbiAKMDAwMDAwMDI2MSAwMDAwMCBuIAp0cmFpbGVyCjw8Ci9TaXplIDYKL1Jvb3QgMyAwIFIKL0luZm8gMSAwIFIKL0lEIFsgPGQzNGZhYTcyYjMzODk5MDQ5OTNjZDViYmIxOTIxNTc1PiA8ZDM0ZmFhNzJiMzM4OTkwNDk5M2NkNWJiYjE5MjE1NzU+IF0KL0VuY3J5cHQgNSAwIFIKPj4Kc3RhcnR4cmVmCjQ3NgolJUVPRgo=', 'base64');

test.describe('pdf merger', () => {
  test('merges files in the chosen order', async ({ page }) => {
    await page.goto('/pdf-merger');
    await page.getByTestId('file-input').setInputFiles([pdf('a.pdf', await sample(3)), pdf('b.pdf', await sample(2))]);
    await expect(page.getByTestId('merge-total')).toHaveText('2 files, 5 pages in total.');
    await page.getByRole('button', { name: 'Move a.pdf down' }).click();
    await expect(page.getByRole('list', { name: 'Files in order' }).getByRole('listitem').first()).toContainText('b.pdf');
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Merge PDFs' }).click()]);
    expect(dl.suggestedFilename()).toBe('merged.pdf');
    expect(await widths((await dl.path())!)).toEqual([101, 102, 101, 102, 103]);
    await expect(page.getByTestId('merge-result')).toContainText('5 page PDF');
  });
  test('explains password protected PDFs', async ({ page }) => {
    await page.goto('/pdf-merger');
    await page.getByTestId('file-input').setInputFiles(pdf('locked.pdf', LOCKED));
    await expect(page.locator('.error-list')).toContainText('locked.pdf: this PDF is password protected');
  });
  test('needs two files, and rejects non-PDF and damaged files', async ({ page }) => {
    await page.goto('/pdf-merger');
    await page.getByTestId('file-input').setInputFiles([pdf('a.pdf', await sample(1)), { name: 'n.txt', mimeType: 'text/plain', buffer: Buffer.from('x') }, pdf('bad.pdf', Buffer.from('%PDF-1.4 nonsense'))]);
    await expect(page.getByRole('alert').getByText('n.txt: this is not a PDF file.')).toBeVisible();
    await expect(page.getByRole('alert').getByText(/bad.pdf: this PDF could not be read/)).toBeVisible();
    await expect(page.getByRole('button', { name: 'Merge PDFs' })).toBeDisabled();
    await page.getByRole('button', { name: 'Remove a.pdf' }).click();
    await expect(page.getByRole('button', { name: 'Merge PDFs' })).toHaveCount(0);
  });
});

test.describe('pdf splitter', () => {
  test('every N pages makes a ZIP of parts', async ({ page }) => {
    await page.goto('/pdf-splitter');
    await page.getByTestId('file-input').setInputFiles(pdf('report.pdf', await sample(7)));
    await expect(page.getByTestId('split-pages')).toHaveText('7 pages');
    await expect(page.getByTestId('split-plan')).toHaveText('This will create 7 files.');
    await page.getByLabel('A new file every N pages').check();
    await page.getByLabel('Pages per file').fill('3');
    await expect(page.getByTestId('split-plan')).toHaveText('This will create 3 files.');
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Split PDF' }).click()]);
    expect(dl.suggestedFilename()).toBe('report-split.zip');
    expect(zipNames((await dl.path())!)).toEqual(['report-part-1.pdf', 'report-part-2.pdf', 'report-part-3.pdf']);
  });
  test('custom ranges, a single result and errors', async ({ page }) => {
    await page.goto('/pdf-splitter');
    await page.getByTestId('file-input').setInputFiles(pdf('report.pdf', await sample(7)));
    await page.getByLabel('Custom page ranges').check();
    await page.getByLabel(/^Page ranges/).fill('9');
    await expect(page.getByText('between 1 and 7')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Split PDF' })).toBeDisabled();
    await page.getByLabel(/^Page ranges/).fill('2-3, 6');
    await expect(page.getByTestId('split-plan')).toHaveText('This will create 2 files.');
    await page.getByLabel(/^Page ranges/).fill('5-6');
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Split PDF' }).click()]);
    expect(dl.suggestedFilename()).toBe('report-part-1.pdf');
    expect(await widths((await dl.path())!)).toEqual([105, 106]);
  });
});

test.describe('pdf page extractor', () => {
  test('keeps pages in the typed order', async ({ page }) => {
    await page.goto('/pdf-page-extractor');
    await page.getByTestId('file-input').setInputFiles(pdf('doc.pdf', await sample(7)));
    await page.getByLabel(/^Pages/).fill('3, 1, 5-6');
    await expect(page.getByTestId('extract-plan')).toContainText('4 pages: 3, 1, 5, 6');
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Create PDF' }).click()]);
    expect(dl.suggestedFilename()).toBe('doc-extracted.pdf');
    expect(await widths((await dl.path())!)).toEqual([103, 101, 105, 106]);
  });
  test('deletes pages and refuses to delete everything', async ({ page }) => {
    await page.goto('/pdf-page-extractor');
    await page.getByTestId('file-input').setInputFiles(pdf('doc.pdf', await sample(7)));
    await page.getByLabel('Delete these pages').check();
    await page.getByLabel(/^Pages/).fill('1, 4-6');
    await expect(page.getByTestId('extract-plan')).toContainText('3 pages: 2, 3, 7');
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Create PDF' }).click()]);
    expect(await widths((await dl.path())!)).toEqual([102, 103, 107]);
    await page.getByLabel(/^Pages/).fill('1-7');
    await expect(page.getByRole('status').filter({ hasText: 'delete every page' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Create PDF' })).toBeDisabled();
    await page.getByLabel(/^Pages/).fill('abc');
    await expect(page.getByRole('status').filter({ hasText: 'not a page or a range' })).toBeVisible();
  });
});
