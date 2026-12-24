import type { Locator } from '@playwright/test';

import { expect, test } from '../support/test';

// The section is the closest parent with a background
const getSection = (text: Locator) => text.locator('xpath=ancestor::*[contains(@class, "section-frame")]');

test('experience shows its title', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { level: 2, name: 'Experience title' })).toBeVisible();
});

[
  { block: 'Career title', color: 'rgb(255, 181, 46)', heading: 'Years heading' },
  { block: 'Certificate 1', color: 'rgb(246, 221, 249)', heading: 'Experience title' },
  // A spacer sits between these two
  { block: 'Contact title', color: 'rgb(60, 26, 120)', heading: 'Contact heading' }
].forEach(({ block, color, heading }) => {
  test(`${heading} shares one section with the block after it`, async ({ page }) => {
    await page.goto('/');

    const section = getSection(page.getByRole('heading', { name: heading }));
    await expect(section).toHaveCSS('background-color', color);
    await expect(section.getByText(block, { exact: true })).toBeVisible();
  });
});
