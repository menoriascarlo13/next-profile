import type { Page } from '@playwright/test';

import { openVisualEditor } from './support/editor';
import { expect, test } from './support/test';

// Only the checker's own code has this text
const CHECKER_CODE = 'accessibilityPing';

test.use({ permissions: ['local-network-access'] });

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
