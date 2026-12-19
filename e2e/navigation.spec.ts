import { expect, test } from '@playwright/test';

const ROUTES = ['/', '/explore', '/human-vision', '/animal-vision', '/live', '/studio', '/vision-quest', '/accessibility', '/palette', '/contrast', '/learn', '/passport', '/performance', '/about', '/privacy', '/help', '/screening'];

for (const route of ROUTES) {
  test(`route ${route} renders one h1 with no console errors or horizontal overflow`, async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto(route);
    await expect(page.locator('h1')).toHaveCount(1);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    expect(overflow).toBe(false);
    expect(errors).toEqual([]);
  });
}

test('unknown routes show the 404 page with a way home', async ({ page }) => {
  await page.goto('/definitely-missing');
  await expect(page.getByRole('link', { name: /home/i }).first()).toBeVisible();
});

test('old URLs redirect', async ({ page }) => {
  await page.goto('/simulator');
  await expect(page).toHaveURL(/\/live/);
});
