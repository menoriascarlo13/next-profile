import home from './content/home.json';
import { expect, test } from './support/test';

test('the button shows every block with its real field names', async ({ page }) => {
  await page.goto('/');
  const bars = page.getByText(/^Storyblok block: /);
  await expect(bars).toHaveCount(0);

  await page.getByRole('button', { name: 'Show the CMS blocks' }).click();
  await expect(page.getByText('Storyblok block: services. Fields: title, items', { exact: true })).toBeVisible();
  await expect(page.getByText('Storyblok block: assistant. Fields: title, suggestions', { exact: true })).toBeVisible();
  // Every block but the spacer, which shows nothing
  await expect(bars).toHaveCount(home.content.body.filter(({ component }) => component !== 'spacer').length);

  await page.getByRole('button', { name: 'Hide the CMS blocks' }).click();
  await expect(bars).toHaveCount(0);
});

test('a page without an intro has no button', async ({ page }) => {
  await page.goto('/steps');

  await expect(page.getByRole('heading', { name: '2 steps' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Show the CMS blocks' })).toHaveCount(0);
});

test("a block the site doesn't know is skipped", async ({ page }) => {
  await page.goto('/unknown-block');

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Hero title');
  await expect(page.getByRole('heading', { name: 'Services title' })).toBeVisible();
  await expect(page.getByText('Unknown block')).toHaveCount(0);
});
