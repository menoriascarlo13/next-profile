import { expect, test } from '../support/test';

test('showcase shows its text and names each icon once', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByText('Showcase title', { exact: true })).toBeVisible();
  await expect(page.getByText('Showcase description', { exact: true })).toBeVisible();

  // Slides repeat to fill wide screens, but screen readers should hear each icon only once
  await expect(page.getByRole('img', { name: 'Icon one' })).toHaveCount(1);
  await expect(page.getByRole('img', { name: 'Icon two' })).toHaveCount(1);
  await expect(page.getByRole('img', { name: 'Icon three' })).toHaveCount(1);
});
