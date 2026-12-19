import { expect, test } from '@playwright/test';

test('animal catalogue filters by tier and opens a profile with sources', async ({ page }) => {
  await page.goto('/animal-vision');
  await page.getByLabel('Search animals').fill('dog');
  await expect(page.getByText(/^1 of \d+ animals shown/)).toBeVisible();
  await page.getByRole('link', { name: /dog/i }).first().click();
  await expect(page.getByRole('heading', { name: 'Dog', level: 1 })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'How it sees' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Open source' }).first()).toBeVisible();
});

test('animals without their own data show a labelled stand-in or an honest no-view note', async ({ page }) => {
  await page.goto('/animal-vision/tiger');
  await expect(page.getByText('Stand-in view: Domestic cat')).toBeVisible();
  await page.goto('/animal-vision/dragonfly');
  await expect(page.getByText('No view offered for this animal')).toBeVisible();
});

test('favourite saves to the Passport and survives a reload', async ({ page }) => {
  await page.goto('/animal-vision/dog');
  await page.getByRole('button', { name: /save to vision passport/i }).click();
  await page.reload();
  await expect(page.getByRole('button', { name: /saved to vision passport/i })).toBeVisible();
});

test('explore search finds results and shows an empty state', async ({ page }) => {
  await page.goto('/explore?q=contrast');
  await expect(page.getByText(/^[1-9]\d* results? for/)).toBeVisible();
  await page.getByLabel('Search', { exact: true }).fill('zzzzqqqq');
  await expect(page.getByText('Nothing found')).toBeVisible();
});

test('home compare slider is keyboard operable', async ({ page }) => {
  await page.goto('/');
  const slider = page.getByRole('slider').first();
  await slider.focus();
  await slider.press('ArrowRight');
  await expect(slider).toBeFocused();
});

test('contrast checker reports a ratio', async ({ page }) => {
  await page.goto('/contrast');
  await expect(page.getByText(/\d+\.\d{2} : 1/).first()).toBeVisible();
});

test('palette can be saved to the Passport', async ({ page }) => {
  await page.goto('/palette');
  await page.getByRole('button', { name: /save/i }).first().click();
  await page.goto('/passport');
  await expect(page.locator('main').getByText(/palette/i).first()).toBeVisible();
});

test('vision quest can be started', async ({ page }) => {
  await page.goto('/vision-quest');
  await page.getByRole('button', { name: /start|play|begin/i }).first().click();
  await expect(page.getByRole('radio').or(page.getByRole('button', { name: /option|pair|palette/i })).first()).toBeVisible();
});

test('performance benchmark runs only when asked', async ({ page }) => {
  await page.goto('/performance');
  await expect(page.getByText('Not measured yet').first()).toBeVisible();
});

test('privacy page lists the storage key', async ({ page }) => {
  await page.goto('/privacy');
  await expect(page.getByText('optiflip.passport.v1')).toBeVisible();
});

test('study pages: hub, a mode, an animal and a tool open with all seven parts', async ({ page }) => {
  await page.goto('/learn/study');
  await expect(page.getByRole('heading', { name: 'Study every feature', level: 1 })).toBeVisible();
  for (const path of ['/learn/study/modes/deuteranopia', '/learn/study/animals/dog', '/learn/study/tools/contrast']) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 2 })).toHaveCount(8);
    await expect(page.getByRole('heading', { name: '7. References and further reading' })).toBeVisible();
  }
  await page.goto('/learn/study/nope/nope');
  await expect(page.getByText('Study page not found').first()).toBeVisible();
});

test('animal catalogue compares one scene through several viewers', async ({ page }) => {
  await page.goto('/animal-vision');
  await expect(page.getByRole('heading', { name: 'One scene, different eyes' })).toBeVisible();
  await expect(page.getByRole('checkbox', { name: 'Honeybee' })).toBeVisible();
  await page.getByRole('checkbox', { name: 'Horse' }).check();
  await expect(page.getByText('Modelled from cited receptor peaks').first()).toBeVisible();
});

test('palette exports CSS variables', async ({ page }) => {
  await page.goto('/palette');
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Export CSS variables' }).click()]);
  expect(download.suggestedFilename()).toBe('optiflip-palette.css');
});

test('learn articles link back to labs and the evidence article shows the model version', async ({ page }) => {
  await page.goto('/learn/wcag-contrast-explained');
  await expect(page.getByRole('link', { name: 'Open Colour & Contrast' })).toBeVisible();
  await page.goto('/learn/evidence-and-science');
  await expect(page.getByRole('heading', { name: /Model data version \d+\.\d+\.\d+/ })).toBeVisible();
});

test('quest feedback links to a study page', async ({ page }) => {
  await page.goto('/vision-quest');
  await page.getByRole('button', { name: /start|play|begin/i }).first().click();
  await page.getByRole('button', { name: /^[A-D]\b|option|pair|palette|ratio|AA|pass|fail/i }).first().click();
  await expect(page.getByRole('link', { name: /Study|Browse all study pages/ }).first()).toBeVisible();
});

test('theme toggle switches to dark and is remembered after a reload', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByRole('button', { name: 'Switch to light theme' })).toBeVisible();
});

test('the optional name is kept locally and top search opens Explore', async ({ page }) => {
  // The top bar is a desktop-width feature; phones use the menu and the Explore page.
  test.skip((page.viewportSize()?.width ?? 0) < 1024, 'top bar is shown from 1024px');
  await page.goto('/');
  await page.getByRole('button', { name: /Change your name/ }).click();
  await page.getByLabel(/Your name/).fill('Asha');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByRole('button', { name: /Asha/ })).toBeVisible();
  await page.getByRole('searchbox', { name: 'Site search' }).fill('dog');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/explore\?q=dog/);
});

test('the sidebar can be hidden and shown again', async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) < 1024, 'the sidebar toggle is a desktop feature');
  await page.goto('/');
  await page.getByRole('button', { name: 'Hide sidebar' }).click();
  await expect(page.getByRole('navigation', { name: 'Main' })).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole('navigation', { name: 'Main' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Show sidebar' }).click();
  await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
});
