import type { Frame, Page } from '@playwright/test';

import { TEXTS } from '../src/configs/texts';
import home from './content/home.json';
import ownTitles from './content/own-titles.json';
import {
  blockFilesWith,
  EDITOR_PARAMS,
  getFilesWith,
  openVisualEditor,
  sendStory,
  sendToEditorBridge
} from './support/editor';
import { expect, test } from './support/test';

// Only the bridge's own code has this text
const BRIDGE_CODE = 'storyblok__outline';

test.use({ permissions: ['local-network-access'] });

const [hero, ...others] = home.content.body;

const getStory = (changes: object, id = home.id) => ({
  ...home,
  content: { ...home.content, body: [{ ...hero, ...changes }, ...others] },
  id
});

test('text typed in the Storyblok editor shows straight away, and stays', async ({ page }) => {
  const { site } = await openVisualEditor(page, '/');
  const title = site.getByRole('heading', { level: 1 }).first();
  await expect(title).toHaveText(hero.title ?? '');

  await sendStory(site, getStory({ title: 'First change' }));
  expect(await title.textContent()).toBe('First change');

  await sendStory(site, getStory({ title: 'Second change' }));
  expect(await title.textContent()).toBe('Second change');
});

test('a change to another story is ignored', async ({ page }) => {
  const { site } = await openVisualEditor(page, '/');

  await sendStory(site, getStory({ title: 'Another page' }, home.id + 1));
  await expect(site.getByRole('heading', { level: 1 }).first()).toHaveText(hero.title ?? '');
});

test('typing on the Swedish page keeps it in Swedish', async ({ page }) => {
  const { site } = await openVisualEditor(page, '/sv/home');
  const title = site.getByRole('heading', { level: 1 }).first();
  await expect(title).toHaveText('Hero title (sv)');

  // The editor can send the English text with each translation in a field of its own
  await sendStory(site, getStory({ intro__i18n__sv: '', title__i18n__sv: 'Ny rubrik' }));
  expect(await title.textContent()).toBe('Ny rubrik');
  await expect(site.getByText(hero.intro ?? '', { exact: true })).toBeVisible();
  // Also in blocks inside other blocks
  await expect(site.getByText('Service text 1 (sv)', { exact: true })).toBeVisible();

  // It can also send the text already in Swedish
  await sendStory(site, getStory({ title: 'Nyare rubrik', title__i18n__sv: undefined }));
  expect(await title.textContent()).toBe('Nyare rubrik');
});

test('the CMS bars show no translation fields while editing', async ({ page }) => {
  const { site } = await openVisualEditor(page, '/');

  await sendStory(site, getStory({ title: 'New title', title__i18n__sv: 'Ny rubrik' }));
  await expect(site.getByRole('heading', { level: 1 }).first()).toHaveText('New title');
  await site.getByRole('button', { name: TEXTS.en.cms.show }).click();
  await expect(site.locator('main')).toContainText(TEXTS.en.cms.block);
  await expect(site.locator('main')).not.toContainText('__i18n__');
});

const getBridgeFiles = (page: Page) => getFilesWith(page, BRIDGE_CODE);

test('the editor loads one bridge', async ({ page }) => {
  const files = getBridgeFiles(page);
  await openVisualEditor(page, '/');

  expect(await files()).toHaveLength(1);
});

test('visitors never load the bridge', async ({ page }) => {
  const files = getBridgeFiles(page);
  await page.goto('/', { waitUntil: 'networkidle' });

  expect(await files()).toHaveLength(0);
});

test("a frame without the editor's parameters never loads the bridge", async ({ page }) => {
  const files = getBridgeFiles(page);
  await page.goto('/robots.txt');
  await page.setContent('<iframe src="/" width="1200" height="800"></iframe>', { waitUntil: 'networkidle' });

  await expect(page.frameLocator('iframe').getByRole('heading', { level: 1 }).first()).toBeVisible();
  expect(await files()).toHaveLength(0);
});

// A reload removes the mark
const markPage = (site: Frame) => site.evaluate(() => Object.assign(window, { isOld: true }) && undefined);
const isMarked = (site: Frame) => site.evaluate(() => 'isOld' in window);

['change', 'published'].forEach((action) => {
  [home.id, String(home.id)].forEach((storyId) => {
    test(`"${action}" with the ${typeof storyId} ${storyId} reloads the page`, async ({ page }) => {
      const { site } = await openVisualEditor(page, '/');
      await markPage(site);

      // Not awaited: the reload can end the script that sends it
      sendToEditorBridge(site, { action, slug: 'home', storyId }).catch(() => undefined);
      await expect.poll(() => isMarked(site).catch(() => true)).toBe(false);
    });
  });

  test(`"${action}" of another story does not reload the page`, async ({ page }) => {
    const { site } = await openVisualEditor(page, '/');
    await markPage(site);

    await sendToEditorBridge(site, { action, slug: 'other', storyId: home.id + 1 });
    expect(await isMarked(site)).toBe(true);
  });
});

test('an older version from the history shows', async ({ page }) => {
  const { site } = await openVisualEditor(page, '/');
  const { content, id } = getStory({ title: 'Older title' });

  await sendStory(site, { content, id });
  expect(await site.getByRole('heading', { level: 1 }).first().textContent()).toBe('Older title');
});

test('typing works after moving to another page in the preview', async ({ page }) => {
  const { site } = await openVisualEditor(page, '/');
  const [otherHero, ...otherBlocks] = ownTitles.content.body;
  await markPage(site);
  await site.evaluate((address) => {
    const { next } = window as unknown as { next: { router: { push: (url: string) => Promise<boolean> } } };

    return next.router.push(address);
  }, `/own-titles?${EDITOR_PARAMS}`);
  const title = site.getByRole('heading', { level: 1 }).first();
  await expect(title).toHaveText(otherHero.title);

  await expect(async () => {
    await sendStory(site, {
      ...ownTitles,
      content: { ...ownTitles.content, body: [{ ...otherHero, title: 'Typed here' }, ...otherBlocks] }
    });
    expect(await title.textContent()).toBe('Typed here');
  }).toPass({ timeout: 5000 });
  // Moved without a new load, and only one bridge is left
  expect(await isMarked(site)).toBe(true);
  await expect(site.locator('#storyblok-bridge-stylesheet')).toHaveCount(1);
});

test('a page left while the bridge loads never starts it', async ({ page }) => {
  let release = () => {};
  const released = new Promise<void>((resolve) => {
    release = resolve;
  });
  const requested = new Promise<void>((resolve) => {
    page.route('**/_next/static/**/*.js', async (route) => {
      const response = await route.fetch();
      if ((await response.text()).includes(BRIDGE_CODE)) {
        resolve();
        await released;
      }
      await route.fulfill({ response });
    });
  });
  const { site } = await openVisualEditor(page, '/', { hasBridge: false });
  await requested;

  // Without the editor's parameters, so the new page starts no bridge either
  await site.evaluate(() => {
    const { next } = window as unknown as { next: { router: { push: (url: string) => Promise<boolean> } } };

    return next.router.push('/own-titles');
  });
  await expect(site.getByRole('heading', { level: 1 }).first()).toHaveText(ownTitles.content.body[0].title ?? '');
  const loaded = page.waitForEvent('requestfinished', (request) => request.url().includes('/_next/static/'));
  release();
  await loaded;
  await site.waitForTimeout(500);

  await expect(site.locator('#storyblok-bridge-stylesheet')).toHaveCount(0);
});

test.describe('when the bridge cannot load', () => {
  // The failed file is an error in the console
  test.use({ expectErrorPage: true });

  test('the page still works and the error is logged', async ({ page }) => {
    await blockFilesWith(page, BRIDGE_CODE);
    const logged = page.waitForEvent('console', {
      predicate: (message) =>
        message.type() === 'error' && message.text().includes('Unable to load the Storyblok bridge'),
      timeout: 15_000
    });
    const { site } = await openVisualEditor(page, '/', { hasBridge: false });

    await logged;
    await expect(site.getByRole('heading', { level: 1 }).first()).toBeVisible();
  });
});
