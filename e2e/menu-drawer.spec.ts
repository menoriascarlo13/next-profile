import type { Page } from '@playwright/test';

import shouldOpenDrawer from '../src/tools/shouldOpenDrawer';
import { expect, test } from './support/test';

type PointType = [x: number, y: number];

const SCREEN = { height: 800, width: 390 };

const getMenuButton = (page: Page) => page.getByRole('button', { exact: true, name: 'Menu' });
const getDialog = (page: Page) => page.getByRole('dialog', { name: 'Menu' });
const getLayer = (page: Page) => page.locator('.menu-layer');
const getDrawer = (page: Page) => page.locator('.menu-drawer');

// 0 is open, 1 is closed. Measured from the dialog, because a scrollbar can take up a part of the window.
const getPosition = (page: Page) =>
  getDrawer(page).evaluate((drawer) => {
    const { left, width } = drawer.getBoundingClientRect();
    const { right } = (drawer.parentElement as HTMLElement).getBoundingClientRect();
    return width ? (left - (right - width)) / width : 1;
  });

const getWidth = (page: Page) => getDrawer(page).evaluate((drawer) => drawer.getBoundingClientRect().width);

const expectOpen = async (page: Page) => {
  await expect(getLayer(page)).toHaveAttribute('data-state', 'open');
  await expect.poll(() => getPosition(page)).toBeCloseTo(0, 2);
};

const expectClosed = async (page: Page) => {
  await expect(getLayer(page)).toHaveAttribute('data-state', 'closed');
  await expect(getDialog(page)).toBeHidden();
};

const open = async (page: Page) => {
  await getMenuButton(page).click();
  await expectOpen(page);
};

/** Real touches, so the browser also applies `touch-action` and scrolls by itself. */
const getFinger = async (page: Page) => {
  const client = await page.context().newCDPSession(page);
  // The time of the events is set here, so the speed doesn't depend on how fast the test runs
  let time = Date.now();
  const send = (type: 'touchCancel' | 'touchEnd' | 'touchMove' | 'touchStart', point?: PointType) =>
    client.send('Input.dispatchTouchEvent', {
      timestamp: time / 1000,
      touchPoints: point ? [{ x: point[0], y: point[1] }] : [],
      type
    });

  const move = async (from: PointType, to: PointType, duration: number) => {
    const steps = Math.max(3, Math.round(duration / 16));
    for (let step = 1; step <= steps; step += 1) {
      const part = step / steps;
      time += duration / steps;
      // eslint-disable-next-line no-await-in-loop -- one after the other
      await send('touchMove', [from[0] + (to[0] - from[0]) * part, from[1] + (to[1] - from[1]) * part]);
      // eslint-disable-next-line no-await-in-loop
      await page.waitForTimeout(duration / steps);
    }
  };

  return {
    cancel: () => send('touchCancel'),
    down: (point: PointType) => {
      time = Date.now();
      return send('touchStart', point);
    },
    move,
    swipe: async (from: PointType, to: PointType, duration: number) => {
      time = Date.now();
      await send('touchStart', from);
      await move(from, to, duration);
      await send('touchEnd');
    },
    /** Lets go after holding still, so without speed. */
    up: () => {
      time += 150;
      return send('touchEnd');
    }
  };
};

test.describe('the decision on release', () => {
  test('a fast swipe goes by its direction', () => {
    expect(shouldOpenDrawer({ position: 0.95, speed: -0.5, wasOpen: false })).toBe(true);
    expect(shouldOpenDrawer({ position: 0.1, speed: 0.5, wasOpen: false })).toBe(false);
    expect(shouldOpenDrawer({ position: 0.05, speed: 0.5, wasOpen: true })).toBe(false);
    expect(shouldOpenDrawer({ position: 0.9, speed: -0.5, wasOpen: true })).toBe(true);
  });

  test('a slow one completes after 35% of the width', () => {
    expect(shouldOpenDrawer({ position: 0.7, speed: -0.4, wasOpen: false })).toBe(false);
    expect(shouldOpenDrawer({ position: 0.6, speed: 0, wasOpen: false })).toBe(true);
    expect(shouldOpenDrawer({ position: 0.35, speed: 0.4, wasOpen: true })).toBe(true);
    expect(shouldOpenDrawer({ position: 0.4, speed: 0, wasOpen: true })).toBe(false);
  });
});

test.describe('on phones', () => {
  test.use({ hasTouch: true, viewport: SCREEN });

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('the button opens the drawer over the page', async ({ page }) => {
    await expect(getDialog(page)).toBeHidden();
    await expect(getMenuButton(page)).toHaveAttribute('aria-haspopup', 'dialog');
    await expect(getMenuButton(page)).toHaveAttribute('aria-expanded', 'false');
    const mainTop = (await page.locator('main').boundingBox())?.y;

    await open(page);
    await expect(page.locator('.menu-header [aria-haspopup]')).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByRole('button', { name: 'Close' })).toBeFocused();
    await expect(page.locator('.menu-scrim')).toHaveCSS('opacity', '1');
    await expect(page.locator('.menu-scrim')).toHaveCSS('background-color', 'rgba(0, 0, 0, 0.6)');
    expect((await page.locator('main').boundingBox())?.y).toBe(mainTop);
    const box = await getDrawer(page).boundingBox();
    expect(box?.width).toBeCloseTo(0.84 * ((await getLayer(page).boundingBox())?.width ?? 0), 0);
    expect(box?.height).toBe(SCREEN.height);

    const links = getDialog(page).getByRole('link');
    await expect(links).toHaveText([
      'Services',
      'Work',
      'Skills',
      'Ask',
      'Certificates',
      'Contact',
      'Blog',
      'English',
      'Svenska',
      'Tagalog',
      'Email me',
      'GitHub',
      'LinkedIn'
    ]);
    await expect(getDialog(page).getByRole('link', { name: 'Email me' })).toHaveAttribute(
      'href',
      'mailto:hello@example.com'
    );
  });

  test('it slides in and the links follow one by one', async ({ page }) => {
    await getMenuButton(page).click();
    const timings = await getLayer(page).evaluate((layer) =>
      layer
        .getAnimations({ subtree: true })
        .map((animation) => ({
          delay: animation.effect?.getTiming().delay,
          duration: animation.effect?.getTiming().duration,
          name: animation instanceof CSSTransition ? animation.transitionProperty : 'link'
        }))
        .filter(({ name }) => ['link', 'opacity', 'transform'].includes(name))
    );
    expect(timings).toContainEqual({ delay: 0, duration: 300, name: 'transform' });
    expect(timings).toContainEqual({ delay: 0, duration: 300, name: 'opacity' });
    const links = timings.filter(({ name }) => name === 'link');
    expect(links.map(({ duration }) => duration)).toEqual(Array(10).fill(350));
    expect(Number(links[1].delay) - Number(links[0].delay)).toBeCloseTo(40);
  });

  test('Close, the dimmed page and Escape close it and return to the button', async ({ page }) => {
    await open(page);
    await page.getByRole('button', { name: 'Close' }).click();
    // It stays in the page while it slides out
    await expect(getLayer(page)).toHaveAttribute('open', '');
    await expectClosed(page);
    await expect(getMenuButton(page)).toBeFocused();

    await open(page);
    await page.touchscreen.tap(20, 400);
    await expectClosed(page);
    await expect(getMenuButton(page)).toBeFocused();

    await open(page);
    await page.keyboard.press('Escape');
    await expect(getLayer(page)).toHaveAttribute('data-state', 'closing');
    await expectClosed(page);
    await expect(getMenuButton(page)).toBeFocused();
  });

  test('it also slides out when the browser closes it by itself', async ({ page }) => {
    await open(page);
    await getLayer(page).evaluate((layer) => (layer as HTMLDialogElement).close());
    const sliding = await getLayer(page).evaluate((layer) =>
      layer
        .getAnimations({ subtree: true })
        .map((animation) => (animation instanceof CSSTransition ? animation.transitionProperty : ''))
    );
    expect(sliding).toEqual(expect.arrayContaining(['display', 'overlay', 'transform']));
    await expectClosed(page);
    await expect(getMenuButton(page)).toBeFocused();
    await open(page);
  });

  test('a link closes it, shows its section and moves the focus there', async ({ page }) => {
    await open(page);
    await getDialog(page).getByRole('link', { name: 'Certificates' }).click();

    await expectClosed(page);
    await expect(page.locator('#certificates')).toBeFocused();
    await expect(page).toHaveURL(/#certificates$/);
    await expect
      .poll(() => page.locator('#certificates').evaluate((section) => Math.round(section.getBoundingClientRect().top)))
      .toBe(52);
  });

  test('the keyboard stays inside the drawer', async ({ page }) => {
    await getMenuButton(page).focus();
    await page.keyboard.press('Enter');
    await expectOpen(page);

    for (let step = 0; step < 12; step += 1) {
      // eslint-disable-next-line no-await-in-loop -- one key after the other
      await page.keyboard.press('Tab');
      // eslint-disable-next-line no-await-in-loop
      const { isOutlined, isOutside } = await page.evaluate(() => {
        const active = document.activeElement as HTMLElement;
        return {
          isOutlined: getComputedStyle(active).outlineStyle === 'solid',
          // The body stands for the browser's own controls
          isOutside: active !== document.body && !active.closest('dialog')
        };
      });
      expect(isOutside).toBe(false);
      // eslint-disable-next-line no-await-in-loop
      expect(isOutlined || (await page.evaluate(() => document.activeElement === document.body))).toBe(true);
    }
  });

  test('a swipe on the bar opens it, following the finger', async ({ page }) => {
    const finger = await getFinger(page);
    await finger.down([300, 37]);
    await finger.move([300, 37], [200, 40], 300);

    await expect(getLayer(page)).toHaveAttribute('data-state', 'dragging');
    const width = await getWidth(page);
    expect(await getPosition(page)).toBeCloseTo(1 - 100 / width, 2);
    expect(Number(await page.locator('.menu-scrim').evaluate((scrim) => getComputedStyle(scrim).opacity))).toBeCloseTo(
      100 / width,
      2
    );
    const running = await getLayer(page).evaluate((layer) => layer.getAnimations({ subtree: true }).length);
    expect(running).toBe(0);

    await finger.move([200, 40], [100, 40], 300);
    expect(await getPosition(page)).toBeCloseTo(1 - 200 / width, 2);
    await finger.up();
    await expectOpen(page);
    await expect(page.getByRole('button', { name: 'Close' })).toBeFocused();
  });

  test('swipes open it by speed or by distance', async ({ page }) => {
    const finger = await getFinger(page);
    await finger.swipe([300, 37], [240, 37], 600);
    await expectClosed(page);

    // It starts on the Menu button, which must not be clicked
    await finger.swipe([350, 37], [290, 37], 50);
    await expectOpen(page);
  });

  test('swipes on the drawer and the dimmed page close it', async ({ page }) => {
    const finger = await getFinger(page);
    await open(page);

    // Slow and short: it returns. It starts on a link, which must not be followed.
    await finger.swipe([120, 200], [200, 200], 700);
    await expectOpen(page);

    // Slow and long
    await finger.swipe([120, 200], [320, 200], 900);
    await expectClosed(page);

    // Fast and short, on a link
    await open(page);
    await finger.swipe([120, 200], [180, 200], 50);
    await expectClosed(page);

    // On the dimmed page
    await open(page);
    await finger.swipe([20, 400], [90, 400], 50);
    await expectClosed(page);

    await expect(page).toHaveURL(/\/$/);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });

  test('a swipe that starts on the languages closes it, and changes nothing', async ({ page }) => {
    await open(page);
    const finger = await getFinger(page);
    const box = await getDialog(page).getByRole('link', { name: 'Svenska' }).boundingBox();
    const from: PointType = [(box?.x ?? 0) + 10, (box?.y ?? 0) + 20];
    await finger.swipe(from, [from[0] + 90, from[1]], 50);

    await expectClosed(page);
    await expect(page).toHaveURL('/');
  });

  test('a swipe that starts on the toggle for the colours closes it, and changes nothing', async ({ page }) => {
    await open(page);
    const finger = await getFinger(page);
    const box = await getDialog(page).getByRole('button', { name: 'Light' }).boundingBox();
    const from: PointType = [(box?.x ?? 0) + 10, (box?.y ?? 0) + 20];
    await finger.swipe(from, [from[0] + 90, from[1]], 50);

    await expectClosed(page);
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'device');
  });

  test('an interrupted touch goes back to the state before it', async ({ page }) => {
    const finger = await getFinger(page);
    await finger.down([300, 37]);
    await finger.move([300, 37], [80, 37], 200);
    await finger.cancel();
    await expectClosed(page);

    await open(page);
    await finger.down([120, 200]);
    await finger.move([120, 200], [350, 200], 200);
    await finger.cancel();
    await expectOpen(page);
  });

  test('Escape during a drag closes it', async ({ page }) => {
    const finger = await getFinger(page);
    await open(page);
    await finger.down([120, 200]);
    await finger.move([120, 200], [180, 200], 300);
    await page.keyboard.press('Escape');
    await finger.up();
    await expectClosed(page);
  });

  test('a mouse can drag it closed', async ({ page }) => {
    await open(page);
    await page.mouse.move(120, 200);
    await page.mouse.down();
    await page.mouse.move(330, 205, { steps: 10 });
    await expect(getLayer(page)).toHaveAttribute('data-state', 'dragging');
    await page.waitForTimeout(150);
    await page.mouse.up();
    await expectClosed(page);
    await expect(page).toHaveURL(/\/$/);
  });

  test('a swipe up or down on the bar scrolls the page', async ({ page }) => {
    const finger = await getFinger(page);
    await finger.swipe([200, 60], [195, 10], 200);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(10);
    await expectClosed(page);
  });

  test('a swipe on the page does not open it', async ({ page }) => {
    const finger = await getFinger(page);
    await finger.swipe([388, 500], [150, 500], 100);
    await expectClosed(page);
  });

  test('the page behind keeps its place', async ({ page }) => {
    await page.evaluate(() => window.scrollTo({ behavior: 'instant', top: 900 }));
    // Playwright's click scrolls the page a little while the bar still shrinks. A real tap doesn't.
    await expect(page.locator('.menu-bar')).toHaveCSS('height', '52px');
    await open(page);
    const finger = await getFinger(page);
    await finger.swipe([30, 600], [30, 200], 200);
    await finger.swipe([200, 600], [200, 200], 200);
    await page.mouse.move(30, 400);
    await page.mouse.wheel(0, 500);
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => window.scrollY)).toBe(900);
    await expectOpen(page);

    await page.keyboard.press('Escape');
    await expectClosed(page);
    expect(await page.evaluate(() => window.scrollY)).toBe(900);
  });

  test('a wider screen closes it', async ({ page }) => {
    await open(page);
    await page.setViewportSize({ height: 700, width: 1200 });
    await expectClosed(page);
    await expect(page.locator('.menu-bar').getByRole('link', { name: 'Contact' })).toBeVisible();
  });
});

test.describe('on a short screen', () => {
  test.use({ hasTouch: true, viewport: { height: 360, width: 640 } });

  test('the drawer scrolls inside', async ({ page }) => {
    await page.goto('/');
    await open(page);
    expect((await getDrawer(page).boundingBox())?.width).toBe(340);
    const finger = await getFinger(page);
    await finger.swipe([450, 300], [455, 80], 200);

    await expect.poll(() => page.locator('.menu-scroll').evaluate((area) => area.scrollTop)).toBeGreaterThan(50);
    await expectOpen(page);
    await getDialog(page).getByRole('link', { name: 'LinkedIn' }).scrollIntoViewIfNeeded();
    await expect(getDialog(page).getByRole('link', { name: 'LinkedIn' })).toBeInViewport();

    // Also there, a sideways swipe closes it
    await finger.swipe([450, 200], [520, 200], 50);
    await expectClosed(page);
  });
});

test.describe('on the narrowest screen', () => {
  test.use({ viewport: { height: 640, width: 320 } });

  test('nothing sticks out', async ({ page }) => {
    await page.goto('/');
    await open(page);
    // The links come in from the side, so only their finished place counts
    await expect
      .poll(() => page.locator('.menu-scroll').evaluate((area) => area.scrollWidth - area.clientWidth))
      .toBeLessThanOrEqual(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  });
});

test.describe('with reduced motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' }, hasTouch: true, viewport: SCREEN });

  test('it changes at once, and still follows the finger', async ({ page }) => {
    await page.goto('/');
    await getMenuButton(page).click();
    expect(await getPosition(page)).toBe(0);
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);

    const finger = await getFinger(page);
    await finger.down([120, 200]);
    await finger.move([120, 200], [180, 200], 200);
    expect(await getPosition(page)).toBeCloseTo(60 / (await getWidth(page)), 2);
    await finger.up();
    // Clicks right after a drag are ignored
    await page.waitForTimeout(100);
    await page.getByRole('button', { name: 'Close' }).click();
    await expectClosed(page);
  });
});
