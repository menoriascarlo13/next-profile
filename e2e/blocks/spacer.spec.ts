import { expect, test } from '../support/test';

test('spacer adds nothing between a heading and its block', async ({ page }) => {
  await page.goto('/');

  const heading = page.getByRole('heading', { name: 'Contact heading' });
  await expect(heading.locator('xpath=following-sibling::*[1]')).toContainText('Contact title');
});
