import { expect, test } from '../support/test';

test('experience shows its title', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { level: 2, name: 'Experience title' })).toBeVisible();
});
