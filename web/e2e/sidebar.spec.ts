import { expect, test } from '@playwright/test';

test('home sidebar lists every tool under its category', async ({ page }) => {
  page.on('pageerror', (e) => { throw e; });
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Tools by category' });
  await expect(nav.locator('a')).toHaveCount(175);
  const toggle = nav.getByRole('button', { name: /Browse tools by category/ });
  if ((page.viewportSize()?.width ?? 1280) < 700) {
    await expect(nav.getByText('PDF tools')).toBeHidden();
    await toggle.click();
  } else {
    await expect(toggle).toBeHidden();
  }
  const link = nav.getByRole('link', { name: 'PDF Merger' });
  await expect(link).toBeHidden();
  await nav.getByText('PDF tools').click();
  await link.click();
  await expect(page).toHaveURL(/\/pdf-merger$/);
});
