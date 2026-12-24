import type { Page } from '@playwright/test';

import { expect, test } from './support/test';

const getMenu = (page: Page) => page.getByRole('navigation', { name: 'Main' });

test('menu links go to the heading of their section', async ({ page }) => {
  await page.goto('/');

  await expect(getMenu(page).getByRole('link')).toHaveText(['Skills', 'Certificates', 'Contact']);
  await expect(getMenu(page).getByRole('link', { name: 'Skills' })).toHaveAttribute('href', '#skills');
  // Skills has no heading block, so the anchor is on the section itself
  await expect(page.locator('#skills')).toContainText('Showcase title');
  await expect(page.locator('#certificates')).toHaveText('Experience title');
  await expect(page.locator('#contact')).toHaveText('Contact heading');
});

test('menu links scroll to their section and back to the top', async ({ page }) => {
  await page.goto('/');

  await getMenu(page).getByRole('link', { name: 'Certificates' }).click();
  await expect(page.locator('#certificates')).toBeInViewport();
  await expect(page).toHaveURL(/#certificates$/);

  await page.getByRole('link', { name: 'Carlo Menorias' }).focus();
  await page.keyboard.press('Enter');
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});

test('menu leaves out sections that are missing or empty', async ({ page }) => {
  await page.goto('/certificates-even');
  await expect(getMenu(page).getByRole('link')).toHaveText(['Certificates']);
  await expect(page.locator('#certificates')).toContainText('Certificate 1');

  await page.goto('/empty');
  await expect(page.getByRole('link', { name: 'Carlo Menorias' })).toBeVisible();
  await expect(getMenu(page)).toHaveCount(0);
});

test('menu links are at least 44px high', async ({ page }) => {
  await page.goto('/');

  const heights = await page
    .getByRole('banner')
    .getByRole('link')
    .evaluateAll((links) => links.map((link) => link.getBoundingClientRect().height));
  expect(heights).toHaveLength(4);
  heights.forEach((height) => expect(height).toBeGreaterThanOrEqual(44));
});

test('scrolling is smooth unless the visitor prefers reduced motion', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'smooth');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto');
});
