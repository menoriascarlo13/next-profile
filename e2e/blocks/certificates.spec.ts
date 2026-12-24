import type { Page } from '@playwright/test';

import home from '../content/home.json';
import { expect, test } from '../support/test';

const getCards = (page: Page) =>
  page
    .getByRole('main')
    .getByRole('listitem')
    .filter({ hasText: /^Certificate \d/ });
const getShowMore = (page: Page) => page.getByRole('button', { name: /^Show more/ });

const FILTERS = [
  { count: 11, name: 'All' },
  { count: 1, name: 'Shopify' },
  { count: 5, name: 'React' },
  { count: 1, name: 'TypeScript' },
  { count: 1, name: 'Node.js' }
];

const pickFilter = async (page: Page, name: string) => {
  const select = page.getByLabel('Filter', { exact: true });

  if (await select.isVisible()) {
    await select.selectOption(name);
  } else {
    await page.getByRole('button', { exact: true, name: name === 'All' ? 'All 11' : name }).click();
  }
};

/* eslint-disable no-await-in-loop -- each click depends on the one before it */
const showAll = async (page: Page, total: number, step: number) => {
  for (let shown = step; shown < total; shown += step) {
    await expect(getShowMore(page)).toHaveText(`Show more (${shown} of ${total})`);
    await expect(getCards(page)).toHaveCount(shown);
    await getShowMore(page).click();
  }
  await expect(getShowMore(page)).toHaveCount(0);
  await expect(getCards(page)).toHaveCount(total);
};
/* eslint-enable no-await-in-loop */

test('sample content has the number of certificates the tests expect', () => {
  const block = home.content.body.find(({ component }) => component === 'certificates');

  expect(block?.certificate).toHaveLength(11);
});

test('certificates link only when they have a URL', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('link', { name: 'Certificate 1' })).toHaveAttribute(
    'href',
    'https://example.com/certificate-1'
  );
  await expect(page.getByText('Certificate 2', { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Certificate 2' })).toHaveCount(0);
});

test('certificates leave out their description and logo', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByText('Certificate 1', { exact: true })).toBeVisible();
  await expect(page.getByText('Description 1', { exact: true })).toHaveCount(0);
  await expect(page.getByRole('img', { name: 'Logo 1' })).toHaveCount(0);
});

test('filters without a match are hidden', async ({ isMobile, page }) => {
  await page.goto('/');

  const names = ['All 11', ...FILTERS.slice(1).map(({ name }) => name)];
  const options = isMobile
    ? page.getByLabel('Filter', { exact: true }).getByRole('option')
    : page.getByRole('group', { name: 'Filter certificates' }).getByRole('button');

  await expect(options).toHaveText(names);
});

test('show more goes away once every certificate is shown', async ({ page }) => {
  await page.goto('/certificates-even');

  await expect(getCards(page)).toHaveCount(4);
  await expect(getShowMore(page)).toHaveCount(0);
});

test('certificates without their list do not break the page', async ({ page }) => {
  const response = await page.goto('/certificates-missing-list');

  expect(response?.status()).toBe(200);
  await expect(page.getByRole('contentinfo')).toBeVisible();
  await expect(getShowMore(page)).toHaveCount(0);
});

const SMALL_SCREENS = [
  { perRow: 2, screen: 'phones', width: 390 },
  { perRow: 3, screen: 'tablets', width: 820 }
];

SMALL_SCREENS.forEach(({ perRow, screen, width }) => {
  test.describe(`on ${screen}`, () => {
    test.use({ viewport: { height: 900, width } });

    FILTERS.forEach(({ count, name }) => {
      test(`${name} shows every match, ${perRow} per row`, async ({ page }) => {
        await page.goto('/');
        await pickFilter(page, name);
        await showAll(page, count, perRow * 2);
        await expect(page.getByRole('group', { name: 'Certificates per row' })).toBeHidden();

        const tops = await getCards(page).evaluateAll((cards) => cards.map((card) => card.getBoundingClientRect().top));
        expect(tops.filter((top) => top === tops[0])).toHaveLength(Math.min(perRow, count));
      });
    });
  });
});

test('a short title replaces the title, which becomes the image text', async ({ page }) => {
  await page.goto('/own-titles');

  await expect(page.getByRole('heading', { level: 2, name: 'Certificates title' })).toBeVisible();
  await expect(page.getByText('Short', { exact: true })).toBeVisible();
  await expect(page.getByRole('img', { name: 'Long certificate title' })).toBeVisible();
  // The heading block in front of it is no longer needed
  await expect(page.getByText('Old certificates heading')).toHaveCount(0);
});

test.describe('on large screens', () => {
  test.use({ viewport: { height: 900, width: 1280 } });

  [2, 3, 4].forEach((view) => {
    FILTERS.forEach(({ count, name }) => {
      test(`${name} shows every match, ${view} per row`, async ({ page }) => {
        await page.goto('/');
        await page.getByRole('button', { name: `${view} per row` }).click();
        await pickFilter(page, name);
        await showAll(page, count, view * 2);
        await expect(page.getByRole('button', { name: `${view} per row` })).toHaveAttribute('aria-pressed', 'true');

        const tops = await getCards(page).evaluateAll((cards) => cards.map((card) => card.getBoundingClientRect().top));
        expect(tops.filter((top) => top === tops[0])).toHaveLength(Math.min(view, count));
      });
    });
  });

  test('two certificates per row is the default', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('button', { name: '2 per row' })).toHaveAttribute('aria-pressed', 'true');
    await expect(getShowMore(page)).toHaveText('Show more (4 of 11)');
  });

  test('changing the filter or the view goes back to the first rows', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: '4 per row' }).click();
    await expect(getShowMore(page)).toHaveText('Show more (8 of 11)');
    await getShowMore(page).click();
    await expect(getCards(page)).toHaveCount(11);

    await page.getByRole('button', { name: '2 per row' }).click();
    await expect(getCards(page)).toHaveCount(4);

    await getShowMore(page).click();
    await expect(getCards(page)).toHaveCount(8);
    await page.getByRole('button', { exact: true, name: 'React' }).click();
    await expect(getCards(page)).toHaveCount(4);
    await expect(page.getByRole('button', { exact: true, name: 'React' })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[aria-live="polite"]').filter({ hasText: 'certificates shown' })).toHaveText(
      'React: 4 of 5 certificates shown'
    );
  });

  test('the view is remembered', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: '3 per row' }).click();
    await page.reload();

    await expect(page.getByRole('button', { name: '3 per row' })).toHaveAttribute('aria-pressed', 'true');
    await expect(getCards(page)).toHaveCount(6);
  });

  test('the view still works when localStorage is blocked', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        get: () => {
          throw new DOMException('Blocked', 'SecurityError');
        }
      });
    });
    await page.goto('/');
    await page.getByRole('button', { name: '3 per row' }).click();

    await expect(getCards(page)).toHaveCount(6);
  });

  test('the last show more moves focus to the first new certificate', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: '4 per row' }).click();
    await expect(getShowMore(page)).toHaveText('Show more (8 of 11)');
    await getShowMore(page).focus();
    await page.keyboard.press('Enter');

    await expect(getCards(page).nth(8)).toBeFocused();
  });
});
