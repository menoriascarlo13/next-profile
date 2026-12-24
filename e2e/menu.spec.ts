import type { Page } from '@playwright/test';

import { expect, test } from './support/test';

const LABELS = ['Services', 'Work', 'Skills', 'Ask', 'Certificates', 'Contact'];

const getMenu = (page: Page) => page.getByRole('navigation', { name: 'Main' });
const getMenuButton = (page: Page) => page.getByRole('banner').getByRole('button');

// The links are behind a button on phones
const openMenu = async (page: Page, isMobile: boolean) => {
  if (isMobile) await getMenuButton(page).click();
};

test('menu links go to the heading of their section', async ({ isMobile, page }) => {
  await page.goto('/');
  await openMenu(page, isMobile);

  await expect(getMenu(page).getByRole('link')).toHaveText(LABELS);
  await expect(getMenu(page).getByRole('link', { name: 'Skills' })).toHaveAttribute('href', '#skills');
  // These have no heading block, so the anchor is on the section itself
  await expect(page.locator('#services')).toContainText('Services title');
  await expect(page.locator('#work')).toContainText('Projects title');
  await expect(page.locator('#skills')).toContainText('Showcase title');
  await expect(page.locator('#ask')).toContainText('Assistant title');
  await expect(page.locator('#certificates')).toHaveText('Experience title');
  await expect(page.locator('#contact')).toHaveText('Contact heading');
});

test('menu links scroll to their section and back to the top', async ({ isMobile, page }) => {
  await page.goto('/');
  await openMenu(page, isMobile);

  await getMenu(page).getByRole('link', { name: 'Certificates' }).click();
  await expect(page.locator('#certificates')).toBeInViewport();
  await expect(page).toHaveURL(/#certificates$/);

  await page.getByRole('link', { name: 'Carlo Menorias' }).focus();
  await page.keyboard.press('Enter');
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});

test('menu leaves out sections that are missing or empty', async ({ isMobile, page }) => {
  await page.goto('/certificates-even');
  await openMenu(page, isMobile);
  await expect(getMenu(page).getByRole('link')).toHaveText(['Certificates']);
  await expect(page.locator('#certificates')).toContainText('Certificate 1');

  await page.goto('/empty');
  await expect(page.getByRole('link', { name: 'Carlo Menorias' })).toBeVisible();
  await expect(getMenu(page)).toHaveCount(0);
  await expect(getMenuButton(page)).toHaveCount(0);
});

test('menu links are at least 44px high', async ({ isMobile, page }) => {
  await page.goto('/');
  await openMenu(page, isMobile);

  const heights = await page
    .getByRole('banner')
    .getByRole('link')
    .evaluateAll((links) => links.map((link) => link.getBoundingClientRect().height));
  expect(heights).toHaveLength(LABELS.length + 1);
  heights.forEach((height) => expect(height).toBeGreaterThanOrEqual(44));
});

test.describe('on phones', () => {
  test.use({ viewport: { height: 800, width: 390 } });

  test('the button opens and closes the menu', async ({ page }) => {
    await page.goto('/');
    await expect(getMenu(page)).toBeHidden();
    await expect(getMenuButton(page)).toHaveText('Menu');
    await expect(getMenuButton(page)).toHaveAttribute('aria-expanded', 'false');
    const heroTop = (await page.getByRole('main').boundingBox())?.y ?? 0;

    await getMenuButton(page).click();
    await expect(getMenu(page)).toBeVisible();
    await expect(getMenuButton(page)).toHaveText('Close');
    await expect(getMenuButton(page)).toHaveAttribute('aria-expanded', 'true');
    // It pushes the page down instead of covering it
    expect((await page.getByRole('main').boundingBox())?.y).toBeGreaterThan(heroTop);

    await getMenuButton(page).click();
    await expect(getMenu(page)).toBeHidden();
  });

  test('Escape closes the menu and returns to the button', async ({ page }) => {
    await page.goto('/');
    await getMenuButton(page).click();
    await getMenu(page).getByRole('link', { name: 'Work' }).focus();
    await page.keyboard.press('Escape');

    await expect(getMenu(page)).toBeHidden();
    await expect(getMenuButton(page)).toBeFocused();
  });

  test('choosing a link closes the menu and shows its section', async ({ page }) => {
    await page.goto('/');
    await getMenuButton(page).click();
    await getMenu(page).getByRole('link', { name: 'Contact' }).click();

    await expect(getMenu(page)).toBeHidden();
    await expect(page.locator('#contact')).toBeInViewport();
  });
});

test('scrolling is smooth unless the visitor prefers reduced motion', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'smooth');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto');
});
