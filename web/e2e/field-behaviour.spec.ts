import { expect, test } from '@playwright/test';
import fs from 'fs';
import path from 'path';

const slugs = fs.readdirSync(path.join(__dirname, '../../tools-spec/tools')).map((f) => f.replace('.json', ''));

test('scrolling keeps a number box selected and unchanged, until a click elsewhere', async ({ page, isMobile }) => {
  test.skip(isMobile, 'mouse wheel only');
  await page.goto('/compound-interest-calculator');
  const box = page.locator('main input[type=number]').first();
  await box.click();
  const before = await box.inputValue();
  await page.mouse.wheel(0, 100);
  await page.waitForTimeout(200);
  await expect(box).toHaveValue(before);
  await expect(box).toBeFocused();
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  const other = page.locator('main input[type=number]').nth(1);
  await other.click();
  await expect(box).not.toBeFocused();
  await expect(other).toBeFocused();
  await page.locator('main h1').click();
  await expect(other).not.toBeFocused();
});

test('empty space around fields does not select them, on any tool page', async ({ page }) => {
  test.setTimeout(600_000);
  const bad: string[] = [];
  for (const slug of slugs) {
    await page.goto('/' + slug);
    const hits = await page.evaluate(() => {
      let count = 0;
      for (const label of document.querySelectorAll('main label')) {
        if (!label.querySelector('input:not([type=checkbox]):not([type=radio]):not([type=file]), select, textarea')) continue;
        label.scrollIntoView({ block: 'center' });
        const r = label.getBoundingClientRect();
        for (let x = r.left + 3; x < r.right; x += 8) for (let y = r.top + 2; y < r.bottom; y += 6) if (document.elementFromPoint(x, y) === label) count++;
      }
      return count;
    });
    if (hits) bad.push(slug);
  }
  expect(bad).toEqual([]);
});
