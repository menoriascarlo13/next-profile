import type { Page } from '@playwright/test';

import { TEXTS } from '../src/configs/texts';
import home from './content/home.json';
import { expect, test } from './support/test';

const [hero, ...others] = home.content.body;

const getStory = (changes: object, id = home.id) => ({
  ...home,
  content: { ...home.content, body: [{ ...hero, ...changes }, ...others] },
  id
});

// Chromium stops a public address from showing a page on this machine
test.use({ launchOptions: { args: ['--disable-features=LocalNetworkAccessChecks'] } });

// The address the site sends its messages to when it runs on http
const EDITOR = 'http://app.storyblok.com/';
// The parts of the address by which the site knows that it is open in the editor
const EDITOR_PARAMS = `_storyblok=${home.id}&_storyblok_c=page&_storyblok_tk[space_id]=1&_storyblok_tk[timestamp]=1`;

// Stands in for Storyblok's editor, which shows the page in a frame and sends it the whole story on every change
const openEditor = async (page: Page, path: string) => {
  const src = `${test.info().project.use.baseURL}${path}?${EDITOR_PARAMS}`;
  await page.route(`${EDITOR}**`, (route) =>
    route.fulfill({
      body: `<script>
        addEventListener('message', ({ data }) => { if (data.action === 'initialized') window.isReady = true; });
      </script><iframe src="${src}" width="1200" height="800"></iframe>`,
      contentType: 'text/html'
    })
  );
  await page.goto(EDITOR);
  await page.waitForFunction(() => 'isReady' in window, null, { timeout: 5000 });
  const [, site] = page.frames();

  const type = async (story: object) => {
    await page.evaluate((event) => window.frames[0].postMessage(event, '*'), { action: 'input', story });
    // Long enough for React to undo the change, if something resets it
    await page.waitForTimeout(200);
  };

  return { site, type };
};

test('text typed in the Storyblok editor shows straight away, and stays', async ({ page }) => {
  const { site, type } = await openEditor(page, '/');
  const title = site.getByRole('heading', { level: 1 }).first();
  await expect(title).toHaveText(hero.title ?? '');

  await type(getStory({ title: 'First change' }));
  expect(await title.textContent()).toBe('First change');

  await type(getStory({ title: 'Second change' }));
  expect(await title.textContent()).toBe('Second change');
});

test('a change to another story is ignored', async ({ page }) => {
  const { site, type } = await openEditor(page, '/');

  await type(getStory({ title: 'Another page' }, home.id + 1));
  await expect(site.getByRole('heading', { level: 1 }).first()).toHaveText(hero.title ?? '');
});

test('a story sent without content is ignored', async ({ page }) => {
  const { site, type } = await openEditor(page, '/');

  // As the editor does while it shows an older version
  await type({ ...home, content: undefined });
  await expect(site.getByRole('heading', { level: 1 }).first()).toHaveText(hero.title ?? '');
});

test('typing on the Swedish page keeps it in Swedish', async ({ page }) => {
  const { site, type } = await openEditor(page, '/sv/home');
  const title = site.getByRole('heading', { level: 1 }).first();
  await expect(title).toHaveText('Hero title (sv)');

  // The editor can send the English text with each translation in a field of its own
  await type(getStory({ intro__i18n__sv: '', title__i18n__sv: 'Ny rubrik' }));
  expect(await title.textContent()).toBe('Ny rubrik');
  await expect(site.getByText(hero.intro ?? '', { exact: true })).toBeVisible();
  // Also in blocks inside other blocks
  await expect(site.getByText('Service text 1 (sv)', { exact: true })).toBeVisible();

  // It can also send the text already in Swedish
  await type(getStory({ title: 'Nyare rubrik', title__i18n__sv: undefined }));
  expect(await title.textContent()).toBe('Nyare rubrik');
});

test('the CMS bars show no translation fields while editing', async ({ page }) => {
  const { site, type } = await openEditor(page, '/');

  await type(getStory({ title: 'New title', title__i18n__sv: 'Ny rubrik' }));
  await expect(site.getByRole('heading', { level: 1 }).first()).toHaveText('New title');
  await site.getByRole('button', { name: TEXTS.en.cms.show }).click();
  await expect(site.locator('main')).toContainText(TEXTS.en.cms.block);
  await expect(site.locator('main')).not.toContainText('__i18n__');
});
