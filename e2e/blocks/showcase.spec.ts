import { expect, test } from '../support/test';

test('showcase with icons shows its text and each icon once', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { level: 2, name: 'Showcase title' })).toBeVisible();
  await expect(page.getByText('Showcase description', { exact: true })).toBeVisible();
  await expect(page.locator('#skills').getByText('Icon one', { exact: true })).toBeVisible();
  await expect(page.locator('#skills ul').first().getByRole('listitem')).toHaveText([
    'Icon one',
    'Icon two',
    'Icon three'
  ]);
  await expect(page.locator('#skills img')).toHaveCount(3);
});

test('showcase without icons shows its text', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByText('Career title', { exact: true })).toBeVisible();
  await expect(page.getByText('Career description', { exact: true })).toBeVisible();
});

test('showcase shows its tools under the icons', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { level: 3, name: 'Tools title' })).toBeVisible();
  await expect(page.locator('#skills ul').last().getByRole('listitem')).toHaveText(['Tool one', 'Tool two']);
});
