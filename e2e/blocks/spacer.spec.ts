import home from '../content/home.json';
import { expect, test } from '../support/test';

test('spacer adds space between sections', async ({ isMobile, page }) => {
  await page.goto('/');

  const position = home.content.body.findIndex(({ component }) => component === 'spacer');
  await expect(page.locator('main > *').nth(position)).toHaveCSS('height', isMobile ? '40px' : '80px');
});
