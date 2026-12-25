import type { Page } from '@playwright/test';

import { TEXTS } from '../src/configs/texts';
import home from './content/home.json';
import { openVisualEditor, sendStory } from './support/editor';
import { expect, test } from './support/test';

// Only the checker's own code has this text
const CHECKER_CODE = 'accessibilityPing';

test.use({ permissions: ['local-network-access'] });

const [hero, ...others] = home.content.body;

const getStory = (changes: object) => ({
  ...home,
  content: { ...home.content, body: [{ ...hero, ...changes }, ...others] }
});

const getCheckerFiles = (page: Page) => {
  const scripts: Promise<string>[] = [];
  page.on('response', (response) => {
    if (response.request().resourceType() === 'script') scripts.push(response.text());
  });

  return async () => (await Promise.all(scripts)).filter((code) => code.includes(CHECKER_CODE));
};

test('the Storyblok editor can check the page', async ({ page }) => {
  const files = getCheckerFiles(page);
  const { check } = await openVisualEditor(page, '/');
  const { counts, ruleTags } = await check();

  expect(counts.passed).toBeGreaterThan(0);
  expect(ruleTags).toContain('wcag22aa');
  expect(await files()).toHaveLength(1);
});

test('visitors never load the checker', async ({ page }) => {
  const files = getCheckerFiles(page);
  await page.goto('/', { waitUntil: 'networkidle' });

  expect(await files()).toHaveLength(0);
});

test("a frame without the editor's parameters never loads the checker", async ({ page }) => {
  const files = getCheckerFiles(page);
  await page.goto('/robots.txt');
  await page.setContent('<iframe src="/" width="1200" height="800"></iframe>', { waitUntil: 'networkidle' });

  await expect(page.frameLocator('iframe').getByRole('heading', { level: 1 }).first()).toBeVisible();
  expect(await files()).toHaveLength(0);
});

test.describe('when the checker cannot load', () => {
  // The failed file is an error in the console
  test.use({ expectErrorPage: true });

  test('the page still works and the error is logged', async ({ page }) => {
    await page.route('**/_next/static/**/*.js', async (route) => {
      const response = await route.fetch();
      const isChecker = (await response.text()).includes(CHECKER_CODE);

      return isChecker ? route.abort() : route.fulfill({ response });
    });
    const logged = page.waitForEvent('console', {
      predicate: (message) => message.type() === 'error' && message.text().includes('accessibility checker'),
      timeout: 15_000
    });
    const { site } = await openVisualEditor(page, '/');

    await logged;
    await expect(site.getByRole('heading', { level: 1 }).first()).toBeVisible();
  });
});

test('nothing waits to enter in the Storyblok editor', async ({ page }) => {
  const { site } = await openVisualEditor(page, '/');

  await expect(site.locator('.hold, .wait, .enter, .play')).toHaveCount(0);
  // Without scrolling. The time is short, because hidden items appear by themselves after 3 seconds.
  await expect
    .poll(
      () =>
        site
          .locator('main')
          .evaluate(
            (main) =>
              Array.from(main.querySelectorAll('[data-enter]')).filter((item) => getComputedStyle(item).opacity !== '1')
                .length
          ),
      { timeout: 1000 }
    )
    .toBe(0);
});

test('a finding names its block, also below the screen', async ({ page }) => {
  const { check } = await openVisualEditor(page, '/');
  const { categories } = await check();
  const getBlocks = (id?: string) =>
    categories
      .filter((category) => !id || category.id === id)
      .flatMap(({ findings }) => [...findings.violations, ...findings.warnings, ...findings.passed])
      .map(({ element }) => `${element.componentName} ${element.blockUid}`);

  expect(getBlocks()).toContain('hero hero');
  // axe skips the contrast of text that is still hidden
  expect(getBlocks('color')).toContain('contact contact');
});

test('blocks inside blocks can be found too', async ({ page }) => {
  const { site } = await openVisualEditor(page, '/');

  await expect(site.locator('li[data-blok-uid="1-sv1"]')).toHaveCount(1);
});

test('the server HTML has no editor data', async ({ request }) => {
  expect(await (await request.get('/')).text()).not.toContain('data-blok');
});

[
  { path: '/', text: 'Typed title' },
  { path: '/sv/home', text: 'Ny rubrik' }
].forEach(({ path, text }) => {
  test(`typed text stays on ${path}, and keeps its block`, async ({ page }) => {
    const { site } = await openVisualEditor(page, path);
    const title = site.getByRole('heading', { level: 1 }).first();
    await expect(site.locator('[data-blok-uid="1-hero"]')).toHaveCount(1);

    await sendStory(site, getStory({ title: 'Typed title', title__i18n__sv: 'Ny rubrik' }));
    expect(await title.textContent()).toBe(text);
    await expect(site.locator('[data-blok-uid="1-hero"]')).toHaveCount(1);
  });
});

test('data that Storyblok sends itself is kept, and shows in no CMS bar', async ({ page }) => {
  const { site } = await openVisualEditor(page, '/');
  const editable = '<!--#storyblok#{"name": "hero", "space": "1", "uid": "hero", "id": "99"}-->';

  await sendStory(site, getStory({ _editable: editable }));
  await expect(site.locator('[data-blok-uid="99-hero"]')).toHaveCount(1);
  await site.getByRole('button', { name: TEXTS.en.cms.show }).click();
  await expect(site.locator('main')).toContainText(TEXTS.en.cms.block);
  await expect(site.locator('main')).not.toContainText('_editable');
});
