import type { Page } from '@playwright/test';

import { ANIMATIONS } from '../scripts/storyblok-setup/definitions.mjs';
import { expect, test } from './support/test';

const STATES = '.play, .wait, .enter, .hold';

const getUnfinished = (page: Page) =>
  page.locator('main').evaluate((main) => ({
    hidden: Array.from(main.querySelectorAll('[data-enter]')).filter((item) => getComputedStyle(item).opacity !== '1')
      .length,
    waiting: main.querySelectorAll('.hold, .wait').length
  }));

const scrollThrough = (page: Page) =>
  page.evaluate(async () => {
    const pause = () =>
      new Promise((resolve) => {
        setTimeout(resolve, 60);
      });
    for (let top = 0; top < document.documentElement.scrollHeight; top += 300) {
      window.scrollTo({ behavior: 'instant', top });
      // eslint-disable-next-line no-await-in-loop -- one screen after the other
      await pause();
    }
    window.scrollTo({ behavior: 'instant', top: 0 });
  });

test('the server HTML holds no animation state', async ({ request }) => {
  const html = await (await request.get('/')).text();
  const classes = Array.from(html.matchAll(/class="([^"]*)"/g)).flatMap(([, names]) => names.split(' '));

  expect(classes).toContain('rise');
  ['enter', 'hold', 'play', 'wait'].forEach((name) => expect(classes).not.toContain(name));
});

test('everything has played after scrolling down and back up', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.hold').first()).toBeAttached();
  await scrollThrough(page);

  await expect.poll(() => getUnfinished(page), { timeout: 10_000 }).toEqual({ hidden: 0, waiting: 0 });
});

test('a menu link shows its section and plays its drawings', async ({ isMobile, page }) => {
  await page.goto('/');
  await expect(page.locator('#work .wait')).toHaveCount(1);
  if (isMobile) await page.getByRole('button', { exact: true, name: 'Menu' }).click();
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Work' }).click();

  await expect(page.locator('#work .wait')).toHaveCount(0);
  await expect(page.locator('#work h2')).toBeInViewport();
  await expect(page.locator('#work h2')).not.toHaveClass(/hold/);
});

test('an item shows when it gets keyboard focus', async ({ page }) => {
  await page.goto('/');
  const card = page.locator('#work li').last();
  await expect(card).toHaveClass(/hold/);
  await card.getByRole('link').evaluate((link) => link.focus({ preventScroll: true }));

  await expect(card).not.toHaveClass(/hold/);
});

test('a mouse on the card plays its drawing again', async ({ isMobile, page }) => {
  test.skip(isMobile, 'Phones play each drawing once');
  await page.goto('/');
  const card = page.locator('#services li').first();
  await card.scrollIntoViewIfNeeded();

  const isPlaying = () =>
    card
      .locator('[data-anim]')
      .evaluate((scene) => scene.getAnimations({ subtree: true }).some(({ playState }) => playState === 'running'));
  await expect(card.locator('.play:not(.wait)')).toHaveCount(1);
  await expect.poll(isPlaying).toBe(false);

  await card.getByRole('heading').hover();
  expect(await isPlaying()).toBe(true);
});

test('the CMS bars open to their own height', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Show the CMS blocks' }).click();

  const heights = await page
    .locator('main .open')
    .first()
    .evaluate((bar) => {
      const [animation] = bar.getAnimations();
      animation.pause();
      return [0, 60, 300].map((time) => {
        animation.currentTime = time;
        return bar.getBoundingClientRect().height;
      });
    });
  expect(heights[0]).toBe(0);
  expect(heights[1]).toBeGreaterThan(0);
  expect(heights[1]).toBeLessThan(heights[2]);
});

test.describe('with reduced motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('nothing moves and nothing is missing', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Show the CMS blocks' }).click();

    await expect(page.locator('main').locator(STATES)).toHaveCount(0);
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
    expect(await getUnfinished(page)).toEqual({ hidden: 0, waiting: 0 });
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the page is complete', async ({ page }) => {
    await page.goto('/');

    // The intro plays without JavaScript, and ends on its finished look
    await expect(page.locator('h1 .rise').first()).toHaveCSS('transform', 'none');
    await expect(page.locator('#services li').first()).toHaveCSS('opacity', '1');
    await expect(page.locator('#services h2')).toHaveCSS('opacity', '1');
    await expect(page.getByRole('img', { name: 'Service drawing 1' })).toBeVisible();
  });
});

test.describe('when the scripts fail to load', () => {
  test.use({ expectErrorPage: true });

  test('the page is complete after 3 seconds', async ({ page }) => {
    await page.route('**/_next/static/chunks/**', (route) => route.abort());
    await page.goto('/');

    await expect(page.locator('.enter')).toHaveCount(0);
    await expect.poll(() => getUnfinished(page), { timeout: 8000 }).toEqual({ hidden: 0, waiting: 0 });
  });
});

test.describe('drawings', () => {
  // The finished picture, without the time it takes to get there
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('an unknown name or an empty field shows the image', async ({ page }) => {
    await page.goto('/');

    const items = page.locator('#services li');
    await expect(items.nth(0).locator('svg[role="img"]')).toHaveCount(1);
    await expect(items.nth(1).locator('img[alt="Service drawing 2"]')).toBeVisible();
    await expect(items.nth(2).locator('img[alt="Service drawing 3"]')).toBeVisible();
    await expect(items.nth(3).locator('img[alt="Service drawing 4"]')).toBeVisible();
  });

  test('every option in Storyblok has a drawing with a label of its own', async ({ page }) => {
    await page.goto('/drawings');

    const drawings = page.locator('main svg[role="img"]');
    await expect(drawings).toHaveCount(Object.keys(ANIMATIONS).length);
    const labels = await drawings.evaluateAll((items) => items.map((item) => item.getAttribute('aria-label')));
    expect(new Set(labels.filter(Boolean)).size).toBe(Object.keys(ANIMATIONS).length);
  });

  test('every drawing ends on the same picture as its image', async ({ browserName, page }) => {
    test.skip(browserName !== 'chromium');
    const shoot = async (url: string, selector: string) => {
      await page.goto(url);
      await page.waitForLoadState('networkidle');
      const boxes = page.locator(selector);
      await expect(boxes).toHaveCount(10);
      // At a size in whole pixels, because the browser rounds the position of an image but not of a drawing
      await page.addStyleTag({
        content: '.shoot { height: 240px; left: 0; position: fixed !important; top: 0; width: 360px; z-index: 9999; }'
      });
      const shots: Buffer[] = [];
      /* eslint-disable no-await-in-loop -- one page, so one screenshot at a time */
      for (let index = 0; index < 10; index += 1) {
        await boxes.nth(index).evaluate((box) => {
          document.querySelector('.shoot')?.classList.remove('shoot');
          box.classList.add('shoot');
        });
        shots.push(await page.screenshot({ clip: { height: 240, width: 360, x: 0, y: 0 } }));
      }
      /* eslint-enable no-await-in-loop */
      return shots;
    };

    const animated = await shoot('/drawings', 'main li [data-anim]');
    const still = await shoot('/drawings-still', 'main li .aspect-\\[3\\/2\\]');
    // Compared as pixels: text and edges may be smoothed a little differently in an image file
    const differences = await page.evaluate(
      async (pairs) => {
        const read = async (data: string) => {
          const image = new Image();
          image.src = `data:image/png;base64,${data}`;
          await image.decode();
          const canvas = document.createElement('canvas');
          canvas.width = image.width;
          canvas.height = image.height;
          const context = canvas.getContext('2d') as CanvasRenderingContext2D;
          context.drawImage(image, 0, 0);
          return context.getImageData(0, 0, image.width, image.height).data;
        };

        return Promise.all(
          pairs.map(async (pair) => {
            const [a, b] = await Promise.all(pair.map(read));
            if (a.length !== b.length) return 1;
            let count = 0;
            for (let index = 0; index < a.length; index += 4) {
              const distance = [0, 1, 2].reduce((sum, part) => sum + Math.abs(a[index + part] - b[index + part]), 0);
              if (distance > 120) count += 1;
            }
            return count / (a.length / 4);
          })
        );
      },
      animated.map((shot, index) => [shot.toString('base64'), still[index].toString('base64')])
    );

    differences.forEach((difference) => expect(difference).toBeLessThan(0.002));
  });
});

test.describe('certificates', () => {
  const getCount = (page: Page) => page.locator('main li[style*="certificate-"]');

  test('quick changes of the filter end on the last one', async ({ page }) => {
    await page.goto('/');
    await page.locator('#certificates').scrollIntoViewIfNeeded();

    if (await page.getByLabel('Filter', { exact: true }).isVisible()) {
      const select = page.getByLabel('Filter', { exact: true });
      await select.selectOption('React');
      await select.selectOption('Shopify');
      await select.selectOption('Node.js');
      await expect(select).toHaveValue('Node.js');
    } else {
      // Without waiting in between, like a quick visitor
      await page.getByRole('group', { name: 'Filter certificates' }).evaluate((group) => {
        const buttons = Array.from(group.querySelectorAll('button'));
        ['React', 'Shopify', 'Node.js'].forEach((name) =>
          buttons.find(({ textContent }) => textContent === name)?.click()
        );
      });
      await expect(page.getByRole('button', { exact: true, name: 'Node.js' })).toHaveAttribute('aria-pressed', 'true');
    }
    await expect(getCount(page)).toHaveText(['Certificate 4']);
  });

  test('two quick clicks on show more both count', async ({ isMobile, page }) => {
    test.skip(isMobile, 'The same code as on a desktop');
    await page.goto('/');
    await page.getByRole('button', { name: /^Show more/ }).evaluate((button) => {
      (button as HTMLButtonElement).click();
      (button as HTMLButtonElement).click();
    });

    await expect(getCount(page)).toHaveCount(11);
    await expect(getCount(page).nth(8)).toBeFocused();
  });
});
