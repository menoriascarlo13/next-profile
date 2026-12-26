import type { Page } from '@playwright/test';

import { isTooWide } from '../src/configs/menu';
import en from '../src/configs/texts/en';
import sv from '../src/configs/texts/sv';
import tl from '../src/configs/texts/tl';
import settings from './content-drafts/settings.json';
import { openVisualEditor, sendToEditorBridge } from './support/editor';
import { expect, test } from './support/test';

// The settings with a menu are a draft, so only previews show them and the other tests keep the automatic menu
const getPreview = (slug: string) => `/preview?secret=e2e-preview-secret&slug=${slug}`;
// The only page to open on this site, since all sites share their saved pages
const LONG_MENU = 'http://localhost:3212/long-menu';

const LABELS = ['My work', 'Path', 'Blog posts', 'Example', 'Services'];

const getMenu = (page: Page) => page.getByRole('navigation', { name: 'Main' });
const getMenuButton = (page: Page) => page.getByRole('button', { exact: true, name: 'Menu' });
const getHrefs = (page: Page) =>
  getMenu(page)
    .getByRole('link')
    .evaluateAll((links) => links.map((link) => link.getAttribute('href')));

// The links are in a drawer on phones
const openMenu = async (page: Page, isMobile: boolean) => {
  if (isMobile) await getMenuButton(page).click();
};

test.describe('a menu in the settings', () => {
  test('is the menu of the homepage', async ({ isMobile, page }) => {
    await page.goto(getPreview('home'));
    await openMenu(page, isMobile);

    await expect(getMenu(page).getByRole('link')).toHaveText(LABELS);
    expect(await getHrefs(page)).toEqual(['#work', '#experience', '/blog', 'https://example.com', '#services']);
  });

  ['blog/project-story', 'empty'].forEach((slug) => {
    test(`is the menu of ${slug} too`, async ({ isMobile, page }) => {
      await page.goto(getPreview(slug));
      await openMenu(page, isMobile);

      await expect(getMenu(page).getByRole('link')).toHaveText(LABELS);
      expect(await getHrefs(page)).toEqual(['/#work', '/#experience', '/blog', 'https://example.com', '/#services']);
    });
  });

  test('leads to a section outside the automatic menu', async ({ isMobile, page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(getPreview('home'));
    await openMenu(page, isMobile);
    await getMenu(page).getByRole('link', { name: 'Path' }).click();

    await expect(page.locator('#experience')).toBeInViewport();
    if (isMobile) await getMenuButton(page).click();
    await expect(getMenu(page).getByRole('link', { name: 'Path' })).toHaveAttribute('aria-current', 'location');
    await expect(getMenu(page).locator('[aria-current]')).toHaveCount(1);
  });

  // The homepage ends with its contact section, whose link has no label here
  test('marks nothing at the bottom when the last section is not in it', async ({ isMobile, page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(getPreview('home'));
    await page.evaluate(() => window.scrollTo({ behavior: 'instant', top: document.documentElement.scrollHeight }));
    await openMenu(page, isMobile);

    await expect(getMenu(page).getByRole('link')).toHaveText(LABELS);
    await expect(page.locator('.menu-bar')).toHaveAttribute('data-small');
    await expect(getMenu(page).locator('[aria-current]')).toHaveCount(0);
  });

  test('stays out of the live site until it is published', async ({ isMobile, page }) => {
    await page.goto('/');
    await openMenu(page, isMobile);

    await expect(getMenu(page).getByRole('link', { name: 'My work' })).toHaveCount(0);
    await expect(getMenu(page).getByRole('link', { name: 'Certificates' })).toBeVisible();
  });
});

test('the preview of the settings is the homepage', async ({ page }) => {
  await page.goto(getPreview('settings'));

  await expect(page.getByRole('heading', { level: 1, name: 'Hero title' })).toBeVisible();
});

test.describe('in the Storyblok editor', () => {
  test.use({ permissions: ['local-network-access'] });

  ['change', 'published'].forEach((action) => {
    test(`"${action}" of the settings reloads the page`, async ({ page }) => {
      const { site } = await openVisualEditor(page, getPreview('settings'), { storyId: settings.id });
      await site.evaluate(() => Object.assign(window, { isOld: true }) && undefined);

      // Not awaited: the reload can end the script that sends it
      sendToEditorBridge(site, { action, slug: 'settings', storyId: settings.id }).catch(() => undefined);
      await expect.poll(() => site.evaluate(() => 'isOld' in window).catch(() => true)).toBe(false);
    });
  });
});

test.describe('a menu that is too long for the bar', () => {
  const getAutomaticLabels = ({ blog, links }: typeof en.menu) => [...Object.values(links), blog];

  test('is longer than the automatic one in any language', () => {
    // As in Storyblok, where the Tagalog labels are found by the English text
    const tagalog = [...getAutomaticLabels({ ...tl.menu, links: { ...tl.menu.links, showcase: 'Mga kasanayan' } })];

    [getAutomaticLabels(en.menu), getAutomaticLabels(sv.menu), getAutomaticLabels(tl.menu), tagalog].forEach((labels) =>
      expect(isTooWide(labels)).toBe(false)
    );
    expect(isTooWide(Array(12).fill('Ten letter'))).toBe(true);
    // Measured at 1200px: the space between many short links, and wide capitals
    expect(isTooWide(['Hem', 'Om', 'Jobb', 'Blogg', 'Pris', 'Team', 'Press', 'Kurs', 'Kontakt', 'FAQ', 'Mer'])).toBe(
      true
    );
    expect(isTooWide(getAutomaticLabels(en.menu).map((label) => label.toUpperCase()))).toBe(true);
  });

  test('is behind the button on wide screens', async ({ page }) => {
    await page.setViewportSize({ height: 800, width: 1280 });
    await page.goto(LONG_MENU);
    const dialog = page.getByRole('dialog');

    await expect(getMenu(page)).toHaveCount(0);
    await getMenuButton(page).click();
    await expect(dialog.getByRole('navigation', { name: 'Main' }).getByRole('link')).toHaveCount(12);
    await expect(page.locator('.menu-layer')).toHaveAttribute('data-state', 'open');
    // Long enough for the drawer to close, if the width of the screen closes it
    await page.waitForTimeout(500);
    await expect(dialog).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(getMenuButton(page)).toBeFocused();
  });

  test('closes after a link to a place on the same page', async ({ page }) => {
    await page.goto(LONG_MENU);
    await getMenuButton(page).click();
    await page.getByRole('dialog').getByRole('link', { exact: true, name: 'Long label 12' }).click();

    await expect(page).toHaveURL(`${LONG_MENU}#top`);
    await expect(page.getByRole('dialog')).toBeHidden();
  });

  [320, 1200, 1920].forEach((width) => {
    test(`does not scroll sideways at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ height: 800, width });
      await page.goto(LONG_MENU);

      await expect(getMenuButton(page)).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    });
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('has the same bar, so nothing jumps', async ({ page }) => {
      await page.setViewportSize({ height: 800, width: 1280 });
      await page.goto(LONG_MENU);

      await expect(getMenuButton(page)).toBeVisible();
      await expect(getMenu(page)).toHaveCount(0);
    });
  });
});
