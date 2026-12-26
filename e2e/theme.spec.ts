import type { Page } from '@playwright/test';

import { BAR_COLORS } from '../src/configs/theme';
import { expect, test } from './support/test';

const LIGHT = 'rgb(60, 26, 120)';
const DARK = 'rgb(26, 12, 56)';

const WIDE = { height: 900, width: 1280 };
const PHONE = { height: 844, width: 390 };

const store = (page: Page, theme: string) =>
  page.addInitScript((value) => {
    if (!window.localStorage.getItem('theme')) window.localStorage.setItem('theme', value);
  }, theme);

const getToggle = (page: Page) => page.getByRole('group', { name: 'Colors' });
const getChoice = (page: Page, name: string) => getToggle(page).getByRole('button', { exact: true, name });
const expectPage = (page: Page, color: string) => expect(page.locator('body')).toHaveCSS('background-color', color);

const openDrawer = async (page: Page) => {
  await page.getByRole('button', { exact: true, name: 'Menu' }).click();
  await expect(page.locator('.menu-layer')).toHaveAttribute('data-state', 'open');
};

/** The browser's bar, as the browser itself picks it: the first tag that fits the device. */
const getBarColor = (page: Page) =>
  page.evaluate(
    () =>
      Array.from(document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')).find(
        ({ media }) => window.matchMedia(media).matches
      )?.content
  );

/** Which third of the toggle the thumb is in. */
const getThumbPlace = (page: Page) =>
  getToggle(page).evaluate((toggle) => {
    const thumb = (toggle.querySelector('.theme-thumb') as HTMLElement).getBoundingClientRect();
    const track = toggle.getBoundingClientRect();
    return Math.round((thumb.left - track.left) / thumb.width);
  });

test.describe('the choice', () => {
  test.use({ viewport: WIDE });

  test('is Device at first, and follows the device without a reload', async ({ page, request }) => {
    expect(await (await request.get('/')).text()).toMatch(/<html[^>]* data-theme="device"/);

    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/');
    await expect(getChoice(page, 'Device')).toHaveAttribute('aria-pressed', 'true');
    await expectPage(page, LIGHT);
    expect(await getBarColor(page)).toBe(BAR_COLORS.light);

    await page.emulateMedia({ colorScheme: 'dark' });
    await expectPage(page, DARK);
    await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark');
    expect(await getBarColor(page)).toBe(BAR_COLORS.dark);
  });

  (
    [
      { color: DARK, device: 'light', name: 'Dark', theme: 'dark' },
      { color: LIGHT, device: 'dark', name: 'Light', theme: 'light' }
    ] as const
  ).forEach(({ color, device, name, theme }) => {
    test(`${name} wins from a ${device} device, and stays`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: device });
      await page.goto('/');
      await getChoice(page, name).click();
      await expectPage(page, color);
      await expect(page.locator('html')).toHaveCSS('color-scheme', theme);
      expect(await getBarColor(page)).toBe(BAR_COLORS[theme]);

      await page.reload();
      await expectPage(page, color);
      await expect(getChoice(page, name)).toHaveAttribute('aria-pressed', 'true');
      expect(await getBarColor(page)).toBe(BAR_COLORS[theme]);

      await page.getByRole('button', { name: 'Language: ' }).click();
      await page.getByRole('link', { name: 'Svenska' }).click();
      await expect(page).toHaveURL('/sv');
      await expectPage(page, color);

      // Back to Device, which gives the browser's bar its two colours again
      await page.getByRole('button', { name: 'Enhet' }).click();
      await expectPage(page, device === 'dark' ? DARK : LIGHT);
      expect(await getBarColor(page)).toBe(BAR_COLORS[device]);
    });

    test.describe('before the scripts have loaded', () => {
      // The scripts that are blocked log an error
      test.use({ expectErrorPage: true });

      test(`${name} shows at once on a ${device} device, also in the toggle`, async ({ page }) => {
        await page.route('**/_next/static/**/*.js', (route) => route.abort());
        await store(page, theme);
        await page.emulateMedia({ colorScheme: device });
        await page.goto('/');

        await expectPage(page, color);
        expect(await getThumbPlace(page)).toBe(theme === 'dark' ? 2 : 0);
        expect(await getBarColor(page)).toBe(BAR_COLORS[theme]);
      });
    });
  });

  test('is set before the browser has anything to draw', async ({ page }) => {
    await store(page, 'dark');
    await page.addInitScript(() => {
      new MutationObserver((_, observer) => {
        if (!document.body) return;
        (window as any).themeAtBody = document.documentElement.dataset.theme;
        observer.disconnect();
      }).observe(document, { childList: true, subtree: true });
    });
    await page.goto('/');
    expect(await page.evaluate(() => (window as any).themeAtBody)).toBe('dark');
  });

  test('is Device when the saved value is unknown', async ({ page }) => {
    await store(page, 'constructor');
    await page.goto('/');
    await expect(getChoice(page, 'Device')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'device');
  });

  test('works without storage, only without a memory', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        get: () => {
          throw new Error('Blocked');
        }
      });
    });
    await page.goto('/');
    await getChoice(page, 'Dark').click();
    await expectPage(page, DARK);
    await expect(getChoice(page, 'Dark')).toHaveAttribute('aria-pressed', 'true');
  });

  test('is the same in another tab', async ({ context, page }) => {
    await page.goto('/');
    const other = await context.newPage();
    await other.goto('/');

    await getChoice(page, 'Dark').click();
    await expectPage(other, DARK);
    await expect(getChoice(other, 'Dark')).toHaveAttribute('aria-pressed', 'true');
    expect(await getBarColor(other)).toBe(BAR_COLORS.dark);
  });

  test('is up to date on a page that comes back from memory', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => {
      window.localStorage.setItem('theme', 'dark');
      window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
    });
    await expectPage(page, DARK);
    await expect(getChoice(page, 'Dark')).toHaveAttribute('aria-pressed', 'true');
  });
});

test.describe('the colours', () => {
  test.use({ viewport: WIDE });

  test('are the same for Dark and for Device on a dark device', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/');
    const read = () =>
      page.evaluate(() => {
        const style = getComputedStyle(document.documentElement);
        return [
          ...['deep', 'dim', 'field', 'field-line', 'ground', 'ink', 'label', 'on-ink'],
          ...['paper', 'tile', 'tint', 'xp', 'xp-disc', 'xp-ink']
        ].map((name) => style.getPropertyValue(`--${name}`));
      });
    const device = await read();
    expect(device).not.toContain('');
    expect(device[4].toUpperCase()).toBe(BAR_COLORS.dark);

    await getChoice(page, 'Dark').click();
    expect(await read()).toEqual(device);

    await getChoice(page, 'Light').click();
    const light = await read();
    expect(light[4].toUpperCase()).toBe(BAR_COLORS.light);
    // `transparent` or `none` are colours too, so every one of them differs
    light.forEach((value, index) => expect(value).not.toBe(device[index]));
  });

  test('change at once, also in the bar', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/');
    await expect(getChoice(page, 'Device')).toBeVisible();

    const colors = await page.evaluate(() => {
      const get = (selector: string) => getComputedStyle(document.querySelector(selector) as Element).backgroundColor;
      (document.querySelector('.menu-bar [data-choice="dark"]') as HTMLElement).click();
      return [get('body'), get('.menu-bar'), get('#services > .section-frame')];
    });
    expect(colors).toEqual([DARK, DARK, 'rgb(42, 20, 86)']);
  });

  test('are the light ones on paper', async ({ page }) => {
    await store(page, 'dark');
    await page.goto('/');
    await expectPage(page, DARK);
    await page.emulateMedia({ media: 'print' });
    await expectPage(page, LIGHT);

    await page.emulateMedia({ colorScheme: 'dark', media: 'screen' });
    await getChoice(page, 'Device').click();
    await expectPage(page, DARK);
    await page.emulateMedia({ colorScheme: 'dark', media: 'print' });
    await expectPage(page, LIGHT);
  });

  test('also reach the page for a wrong address', async ({ browser }) => {
    const context = await browser.newContext({ colorScheme: 'dark' });
    const page = await context.newPage();
    await page.goto('/nope');
    await expectPage(page, DARK);
    await context.close();
  });
});

test.describe('the toggle in the bar', () => {
  test.use({ viewport: WIDE });

  test('has a size and a name for everything, in each language', async ({ page }) => {
    await page.goto('/');
    expect(await getToggle(page).boundingBox()).toMatchObject({ height: 48, width: 124 });

    const names = [
      { group: 'Colors', labels: ['Light', 'Device', 'Dark'], path: '/' },
      { group: 'Färger', labels: ['Ljust', 'Enhet', 'Mörkt'], path: '/sv' },
      { group: 'Mga kulay', labels: ['Maliwanag', 'Device', 'Madilim'], path: '/tl' }
    ];
    // eslint-disable-next-line no-restricted-syntax -- one page after the other
    for (const { group, labels, path } of names) {
      // eslint-disable-next-line no-await-in-loop
      await page.goto(path);
      const buttons = page.getByRole('group', { name: group }).getByRole('button');
      // eslint-disable-next-line no-await-in-loop
      const found = await buttons.evaluateAll((all) =>
        all.map((button) => [button.ariaLabel, button.getAttribute('title')])
      );
      expect(found).toEqual(labels.map((label) => [label, label]));
    }
  });

  test('works with the keyboard, and shows where the focus is', async ({ page }) => {
    await page.goto('/');
    await getChoice(page, 'Light').focus();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await expect(getChoice(page, 'Dark')).toBeFocused();
    await page.keyboard.press('Space');
    await expectPage(page, DARK);
    await expect(getChoice(page, 'Dark')).toHaveCSS('outline-style', 'solid');
    await expect(getChoice(page, 'Device')).toHaveAttribute('aria-pressed', 'false');
  });

  test('stands still while the page loads, and moves after a click', async ({ page }) => {
    await store(page, 'dark');
    await page.addInitScript(() => {
      (window as any).moves = [];
      ['transitionrun', 'animationstart'].forEach((type) =>
        document.addEventListener(type, ({ target }) => {
          if ((target as Element).closest('.theme-toggle')) (window as any).moves.push(type);
        })
      );
    });
    await page.goto('/');
    await expect(getChoice(page, 'Dark')).toHaveAttribute('aria-pressed', 'true');
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => (window as any).moves)).toEqual([]);
    expect(await getThumbPlace(page)).toBe(2);

    await getChoice(page, 'Light').click();
    await expect.poll(() => getThumbPlace(page)).toBe(0);
    expect(await page.evaluate(() => (window as any).moves)).toEqual(
      expect.arrayContaining(['transitionrun', 'animationstart'])
    );
    await expect(getToggle(page)).not.toHaveAttribute('data-moving');
  });

  test('jumps with reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await getChoice(page, 'Dark').click();
    expect(await getThumbPlace(page)).toBe(2);
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  });
});

test.describe('the toggle in the phone drawer', () => {
  test.use({ hasTouch: true, viewport: PHONE });

  test('changes the page and leaves the drawer open', async ({ page }) => {
    await page.goto('/');
    await openDrawer(page);
    const languages = await page.getByRole('dialog').getByRole('navigation', { name: 'Language' }).boundingBox();
    const toggle = await getToggle(page).boundingBox();
    expect(toggle?.height).toBe(52);
    expect(toggle?.width).toBeCloseTo(languages?.width ?? 0, 1);

    await getChoice(page, 'Dark').tap();
    await expectPage(page, DARK);
    await expect(page.locator('.menu-layer')).toHaveAttribute('data-state', 'open');

    // Opening the drawer again shows the choice without moving
    await expect(getToggle(page)).not.toHaveAttribute('data-moving');
    await page.getByRole('button', { name: 'Close' }).click();
    await expect(page.locator('.menu-layer')).toHaveAttribute('data-state', 'closed');
    await openDrawer(page);
    expect(await getThumbPlace(page)).toBe(2);
  });

  ['/', '/sv', '/tl'].forEach((path) => {
    test(`the drawer on ${path} fits without scrolling`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(path);
      await page.locator('.menu-bar button:visible').click();
      // The site has two contact links, the sample content three
      await page
        .locator('.menu-scroll a.button')
        .last()
        .evaluate((link) => link.remove());
      const hidden = await page.locator('.menu-scroll').evaluate((area) => area.scrollHeight - area.clientHeight);
      expect(hidden).toBeLessThanOrEqual(0);
    });
  });
});
