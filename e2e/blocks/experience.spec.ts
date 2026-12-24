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

test('experience with steps is a section of its own', async ({ page }) => {
  await page.goto('/');

  const section = getSection(page.getByRole('heading', { level: 2, name: 'Path title' }));
  await expect(section).toHaveCSS('background-color', 'rgb(255, 181, 46)');
  await expect(section.getByRole('listitem')).toHaveCount(3);
  await expect(section.getByText('Step note 1', { exact: true })).toBeVisible();
  await expect(section.getByText('Years heading')).toHaveCount(0);
});

[320, 390, 820, 1280].forEach((width) => {
  test(`2 to 5 steps fit at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ height: 900, width });
    await page.goto('/steps');

    await expect(page.getByRole('heading', { name: '5 steps' })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    // No text is wider than its step
    const tooWide = await page
      .locator('ol h3, ol p')
      .evaluateAll((texts) => texts.filter((text) => text.scrollWidth > text.clientWidth + 1).length);
    expect(tooWide).toBe(0);
  });
});
