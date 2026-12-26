import type { Page } from '@playwright/test';

import { expect, test } from './support/test';

const SECTIONS = ['Services', 'Work', 'Skills', 'Ask', 'Certificates', 'Contact'];
const LABELS = [...SECTIONS, 'Blog'];

const getMenu = (page: Page) => page.getByRole('navigation', { name: 'Main' });
const getMenuButton = (page: Page) => page.getByRole('button', { exact: true, name: 'Menu' });
const getBar = (page: Page) => page.locator('.menu-bar');
// The small bar has a layer of its own, which fades in
const getSmallBarColor = (page: Page) =>
  getBar(page).evaluate((bar) => {
    const { backgroundColor, opacity } = getComputedStyle(bar, '::before');
    return [backgroundColor, opacity];
  });
const getName = (page: Page) => page.getByRole('link', { name: 'Carlo Menorias' });

// The links are in a drawer on phones
const openMenu = async (page: Page, isMobile: boolean) => {
  if (isMobile) await getMenuButton(page).click();
};

const scrollTo = (page: Page, top: number) =>
  page.evaluate((y) => window.scrollTo({ behavior: 'instant', top: y }), top);

const getTop = (page: Page, selector: string) =>
  page.locator(selector).evaluate((element) => Math.round(element.getBoundingClientRect().top));

test('menu links go to their section', async ({ isMobile, page }) => {
  await page.goto('/');
  await openMenu(page, isMobile);

  await expect(getMenu(page).getByRole('link')).toHaveText(LABELS);
  await expect(getMenu(page).getByRole('link', { name: 'Skills' })).toHaveAttribute('href', '#skills');
  await expect(page.locator('#services')).toContainText('Services title');
  await expect(page.locator('#work')).toContainText('Projects title');
  await expect(page.locator('#skills')).toContainText('Showcase title');
  await expect(page.locator('#ask')).toContainText('Assistant title');
  // The section includes the heading block in front of it
  await expect(page.locator('#certificates')).toContainText('Experience title');
  await expect(page.locator('#certificates')).toContainText('Certificate 1');
  await expect(page.locator('#contact')).toContainText('Contact heading');
});

test('the name goes back to the top', async ({ isMobile, page }) => {
  await page.goto('/#certificates');
  // The page has to arrive there first, or the browser finishes that scroll instead
  await expect(getBar(page)).toHaveAttribute('data-small', '');
  await expect.poll(async () => Math.abs((await getTop(page, '#certificates')) - (isMobile ? 52 : 56))).toBeLessThan(2);

  await getName(page).focus();
  await page.keyboard.press('Enter');
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});

test('menu leaves out sections that are missing or empty', async ({ isMobile, page }) => {
  await page.goto('/certificates-even');
  await openMenu(page, isMobile);
  await expect(getMenu(page).getByRole('link')).toHaveText(['Certificates', 'Blog']);
  await expect(page.locator('#certificates')).toContainText('Certificate 1');
});

test('sections outside the automatic menu can be linked to', async ({ page }) => {
  await page.goto('/#experience');

  await expect(page.locator('#experience')).toContainText('Path title');
  await expect(page.locator('#experience')).toBeInViewport();
  await expect(page.locator('#articles')).toContainText('Latest articles');
  await expect(page.locator('#experience, #articles')).toHaveCount(2);
  // Focus moves to a section after its link, so each needs a name
  await expect(page.getByRole('region', { name: 'Experience' })).toHaveId('experience');
  await expect(page.getByRole('region', { name: 'Articles' })).toHaveId('articles');
});

test("a page without sections for the menu shows the homepage's", async ({ isMobile, page }) => {
  await page.goto('/empty');
  await openMenu(page, isMobile);
  const links = getMenu(page).getByRole('link');

  await expect(links).toHaveText(LABELS);
  expect(await links.evaluateAll((all) => all.map((link) => link.getAttribute('href')))).toEqual([
    '/#services',
    '/#work',
    '/#skills',
    '/#ask',
    '/#certificates',
    '/#contact',
    '/blog'
  ]);
  if (isMobile) {
    await expect(page.getByRole('dialog').getByRole('link', { name: 'Email me' })).toBeVisible();
  }

  await links.filter({ hasText: 'Skills' }).click();
  await expect(page).toHaveURL('/#skills');
  await expect(page.locator('#skills')).toBeInViewport();
});

test('menu links are at least 44px high', async ({ isMobile, page }) => {
  await page.goto('/');
  const nameHeight = (await getName(page).boundingBox())?.height;
  await openMenu(page, isMobile);

  const heights = await getMenu(page)
    .getByRole('link')
    .evaluateAll((links) => links.map((link) => link.getBoundingClientRect().height));
  expect(heights).toHaveLength(LABELS.length);
  [nameHeight, ...heights].forEach((height) => expect(height).toBeGreaterThanOrEqual(44));
});

[390, 820, 1024, 1280, 1920].forEach((width) => {
  test.describe(`at ${width}px`, () => {
    test.use({ viewport: { height: 850, width } });

    const isPhone = width < 768;
    const hasDrawer = width < 1200;
    const [high, small] = isPhone ? [74, 52] : [87, 56];

    test('the bar stays on screen and shrinks without moving the page', async ({ page }) => {
      await page.goto('/');
      await expect(getBar(page)).toHaveCSS('height', `${high}px`);
      await expect(getBar(page)).toHaveCSS('background-color', 'rgb(60, 26, 120)');
      await expect(getName(page)).toHaveCSS('font-size', isPhone ? '20px' : '22px');
      const mainTop = await getTop(page, 'main');
      const pageHeight = await page.evaluate(() => document.documentElement.scrollHeight);
      expect(mainTop).toBe(high);

      await scrollTo(page, 24);
      await page.waitForTimeout(400);
      await expect(getBar(page)).toHaveCSS('height', `${high}px`);

      await scrollTo(page, 30);
      await expect(getBar(page)).toHaveCSS('height', `${small}px`);
      await expect.poll(() => getSmallBarColor(page)).toEqual(['rgb(43, 15, 92)', '1']);
      await expect(getName(page)).toHaveCSS('font-size', '18px');
      expect(await getTop(page, 'main')).toBe(mainTop - 30);
      expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(pageHeight);

      await scrollTo(page, pageHeight / 2);
      expect(await getTop(page, '.menu-bar')).toBe(0);
      await scrollTo(page, pageHeight);
      expect(await getTop(page, '.menu-bar')).toBe(0);

      await scrollTo(page, 0);
      await expect(getBar(page)).toHaveCSS('height', `${high}px`);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    });

    test('every link shows its section and CMS bar right below the menu', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('/');
      await page.getByRole('button', { name: 'Show the CMS blocks' }).click();

      // eslint-disable-next-line no-restricted-syntax -- one after the other
      for (const label of SECTIONS) {
        // eslint-disable-next-line no-await-in-loop
        await openMenu(page, hasDrawer);
        // eslint-disable-next-line no-await-in-loop
        await getMenu(page).getByRole('link', { name: label }).click();
        const section = page.getByRole('region', { exact: true, name: label });
        // eslint-disable-next-line no-await-in-loop
        await expect(section).toBeFocused();

        // eslint-disable-next-line no-await-in-loop
        const { isAtEnd, top } = await section.evaluate((element) => ({
          isAtEnd: window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1,
          top: Math.round(element.getBoundingClientRect().top)
        }));
        // The last section can be too short to reach the top
        if (isAtEnd) expect(top).toBeGreaterThanOrEqual(small);
        else expect(Math.abs(top - small)).toBeLessThanOrEqual(1);
        // eslint-disable-next-line no-await-in-loop
        await expect(section.getByText('Storyblok block:').first()).toBeInViewport();
      }
    });
  });
});

test('clicks below the small bar reach the page', async ({ page }) => {
  await page.goto('/');
  await scrollTo(page, 400);
  await expect(getBar(page)).toHaveAttribute('data-small', '');

  const hit = await page.evaluate(() => {
    const bar = document.querySelector('.menu-bar') as HTMLElement;
    const y = bar.getBoundingClientRect().bottom + 3;
    return {
      isInHeader: Boolean(document.elementFromPoint(100, y)?.closest('header')),
      isUnderHeader: y < (document.querySelector('header') as HTMLElement).getBoundingClientRect().bottom
    };
  });
  // The bar may still be shrinking, but it never leaves a gap that blocks the page
  expect(hit.isInHeader).toBe(false);
});

test('focus stays visible below the bar when going back with the keyboard', async ({ isMobile, page }) => {
  test.skip(isMobile, 'Needs a keyboard');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#contact');
  await page.locator('#contact a').first().focus();

  for (let step = 0; step < 12; step += 1) {
    // eslint-disable-next-line no-await-in-loop -- one key after the other
    await page.keyboard.press('Shift+Tab');
    // eslint-disable-next-line no-await-in-loop
    const top = await page.evaluate(() => document.activeElement?.getBoundingClientRect().top ?? 0);
    expect(top).toBeGreaterThanOrEqual(55);
  }
});

test('the section shows a focus outline only after the keyboard chose its link', async ({ isMobile, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const section = page.locator('#skills');
  const frame = section.locator('> .section-frame');

  await openMenu(page, isMobile);
  await getMenu(page).getByRole('link', { name: 'Skills' }).click();
  await expect(section).toBeFocused();
  await expect(section).toHaveCSS('outline-style', 'none');
  await expect(frame).toHaveCSS('outline-style', 'none');

  await openMenu(page, isMobile);
  await getMenu(page).getByRole('link', { name: 'Skills' }).press('Enter');
  await expect(section).toBeFocused();
  await expect(frame).toHaveCSS('outline-style', 'solid');
});

test('focus in the menu does not scroll the page', async ({ page }) => {
  await page.goto('/');
  await scrollTo(page, 900);
  await getName(page).focus();
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => window.scrollY)).toBe(900);
});

test('the menu marks the section on screen', async ({ isMobile, page }) => {
  await page.goto('/');
  const getCurrent = () =>
    page
      .locator(isMobile ? '.menu-drawer nav a[href^="#"]' : '.menu-bar nav a[href^="#"]')
      .evaluateAll((links) => links.filter((link) => link.ariaCurrent).map((link) => link.textContent));
  const show = (selector: string) =>
    page.locator(selector).evaluate((element) => {
      window.scrollBy({ behavior: 'instant', top: element.getBoundingClientRect().top - 60 });
    });
  await expect(getName(page)).toBeVisible();
  expect(await getCurrent()).toEqual([]);

  await show('#services');
  await expect.poll(getCurrent).toEqual(['Services']);
  await show('#work');
  await expect.poll(getCurrent).toEqual(['Work']);
  // The path has no link
  await show('main > section:has-text("Path title")');
  await expect.poll(getCurrent).toEqual([]);
  await scrollTo(page, 100_000);
  await expect.poll(getCurrent).toEqual(['Contact']);

  const link = page.locator(isMobile ? '.menu-drawer nav a[href^="#"]' : '.menu-bar nav a[href^="#"]').last();
  await expect(link).toHaveAttribute('aria-current', 'location');
  if (isMobile) {
    await expect(link).toHaveCSS('color', 'rgb(255, 181, 46)');
  } else {
    await expect(link.locator('.menu-line')).toHaveCSS('transform', 'none');
    const other = page.locator('.menu-bar nav a').first();
    await expect(other.locator('.menu-line')).toHaveCSS('transform', 'matrix(0, 0, 0, 1, 0, 0)');
    await other.hover();
    await expect(other.locator('.menu-line')).toHaveCSS('transform', 'none');
  }

  await scrollTo(page, 0);
  await expect.poll(getCurrent).toEqual([]);
});

test('scrolling through the page keeps layout shift below 0.1', async ({ page }) => {
  await page.goto('/');
  const shift = await page.evaluate(async () => {
    let total = 0;
    new PerformanceObserver((list) =>
      list.getEntries().forEach((entry) => {
        total += (entry as unknown as { value: number }).value;
      })
    ).observe({ buffered: true, type: 'layout-shift' });
    for (let top = 0; top < document.documentElement.scrollHeight; top += 200) {
      window.scrollTo({ behavior: 'instant', top });
      // eslint-disable-next-line no-await-in-loop -- one step after the other
      await new Promise((resolve) => {
        setTimeout(resolve, 60);
      });
    }
    window.scrollTo({ behavior: 'instant', top: 0 });
    await new Promise((resolve) => {
      setTimeout(resolve, 500);
    });
    return total;
  });
  expect(shift).toBeLessThan(0.1);
});

test('scrolling is smooth unless the visitor prefers reduced motion', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'smooth');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto');
});
