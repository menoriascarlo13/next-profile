import type { Page } from '@playwright/test';

import { TEXTS } from '../src/configs/texts';
import home from './content/home.json';
import { BRIDGE_SCRIPT, getSite, sendStory } from './support/editor';
import { expect, test } from './support/test';

const [hero, ...others] = home.content.body;

const getStory = (changes: object, id = home.id) => ({
  ...home,
  content: { ...home.content, body: [{ ...hero, ...changes }, ...others] },
  id
});

// Stands in for Storyblok's editor, which shows the page in a frame and sends it the whole story on every change
const openEditor = async (page: Page, path: string) => {
  await page.route('https://app.storyblok.com/**', (route) =>
    route.fulfill({
      body: BRIDGE_SCRIPT,
      contentType: 'text/javascript'
    })
  );
  await page.goto('/robots.txt');
  await page.setContent(
    `<iframe src="${path}?_storyblok=${home.id}&_storyblok_tk[timestamp]=1" width="1200" height="800"></iframe>`
  );
  const site = await getSite(page);
  const type = (story: object) => sendStory(site, story);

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
