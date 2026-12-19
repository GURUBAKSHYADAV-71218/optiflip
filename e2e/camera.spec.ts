import { expect, test } from '@playwright/test';

test('camera does not start until the user presses start', async ({ page }) => {
  await page.goto('/live');
  const hasStream = await page.evaluate(() => Array.from(document.querySelectorAll('video')).some((v) => v.srcObject));
  expect(hasStream).toBe(false);
});

test('start and stop release the camera (fake device)', async ({ page }) => {
  await page.goto('/live');
  await page.locator('#live-start').click();
  await expect(page.locator('canvas').first()).toBeVisible();
  await page.getByRole('button', { name: /stop/i }).first().click();
  const hasStream = await page.evaluate(() => Array.from(document.querySelectorAll('video')).some((v) => v.srcObject));
  expect(hasStream).toBe(false);
});
