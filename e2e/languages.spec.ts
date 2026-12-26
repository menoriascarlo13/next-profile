import type { Locator, Page } from '@playwright/test';

import { getPath, LanguageType } from '../src/configs/languages';
import { TEXTS } from '../src/configs/texts';
import { expect, test } from './support/test';

[
  { code: 'en', path: '/', title: 'Hero title' },
  { code: 'sv', path: '/sv', title: 'Hero title (sv)' },
  // The address that Storyblok's editor opens
  { code: 'sv', path: '/sv/home', title: 'Hero title (sv)' },
  { code: 'tl', path: '/tl', title: 'Hero title (tl)' }
].forEach(({ code, path, title }) => {
  test(`${path} shows the page in its language`, async ({ page }) => {
    await page.goto(path);

    await expect(page.locator('html')).toHaveAttribute('lang', code);
    await expect(page.getByRole('heading', { exact: true, level: 1, name: title })).toBeVisible();
  });
});

test('translated text reaches nested blocks, and certificates keep their names', async ({ page }) => {
  await page.goto('/tl');

  await expect(page.getByText('Service text 1 (tl)', { exact: true })).toBeVisible();
  await expect(page.getByText('Hero name (tl)', { exact: true })).toBeVisible();
  await expect(page.locator('#certificates')).toContainText('Certificate 1');
  await expect(page.locator('#certificates')).not.toContainText('Certificate 1 (tl)');
});

const getTitleEdge = (page: Page) =>
  page
    .getByRole('heading', { level: 1 })
    .locator('.rise')
    .last()
    .evaluate((word) => {
      const range = document.createRange();
      range.selectNodeContents(word);
      return range.getBoundingClientRect().right;
    });

['long-word', 'unbroken-word'].forEach((slug) => {
  test(`/${slug} keeps a long word in the headline on a narrow phone`, async ({ page }) => {
    await page.setViewportSize({ height: 640, width: 320 });
    await page.goto(`/${slug}`);

    expect(await getTitleEdge(page)).toBeLessThanOrEqual(300);
  });
});

test('a long word without a soft hyphen stays off the photo on a tablet', async ({ page }) => {
  await page.setViewportSize({ height: 1024, width: 768 });
  await page.goto('/unbroken-word');
  const photo = await page.locator('main img').first().locator('..').boundingBox();

  expect(await getTitleEdge(page)).toBeLessThanOrEqual(photo?.x ?? 0);
});

test('missing and empty translations show the English text', async ({ page }) => {
  await page.goto('/sv');
  await expect(page.getByRole('heading', { exact: true, name: 'Services title' })).toBeVisible();
  await expect(page.getByRole('heading', { exact: true, name: 'Projects title' })).toBeVisible();

  await page.goto('/tl');
  await expect(page.getByRole('heading', { exact: true, name: 'Services title' })).toBeVisible();
});

test.describe('a browser set to Swedish', () => {
  test.use({ locale: 'sv-SE' });

  test('stays on the English page', async ({ page }) => {
    await page.goto('/');

    expect(new URL(page.url()).pathname).toBe('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });
});

test('other pages exist in English only', async ({ request }) => {
  const getStatus = async (path: string) => (await request.get(path)).status();

  expect(await getStatus('/work/project')).toBe(200);
  expect(await getStatus('/sv/work/project')).toBe(404);
  expect(await getStatus('/tl/work/project')).toBe(404);
  expect(await getStatus('/tl/nope')).toBe(404);
});

test('an outage is an error in every language, not a missing page', async ({ request }) => {
  expect((await request.get('/sv/outage')).status()).toBe(500);
  expect((await request.get('/tl/outage')).status()).toBe(500);
});

const TRANSLATED = [
  {
    close: 'Stäng',
    code: 'sv',
    links: ['Tjänster', 'Projekt', 'Kompetens', 'Fråga', 'Certifikat', 'Kontakt', 'Blogg'],
    menu: 'Meny',
    notFound: '404 - Sidan hittades inte'
  },
  {
    close: 'Isara',
    code: 'tl',
    links: ['Serbisyo', 'Gawa', 'Kasanayan', 'Magtanong', 'Sertipiko', 'Kontak', 'Blog'],
    menu: 'Menu',
    notFound: '404 - Hindi nahanap ang pahina'
  }
] as const;

TRANSLATED.forEach(({ close, code, links, menu, notFound }) => {
  const texts = TEXTS[code];

  test.describe(`text from the code in ${code}`, () => {
    test('the menu is translated, and its anchors are not', async ({ isMobile, page }) => {
      await page.goto(`/${code}`);
      if (isMobile) {
        await page.getByRole('button', { exact: true, name: menu }).click();
        await expect(page.getByRole('button', { exact: true, name: close })).toBeVisible();
      }
      const items = page.getByRole('navigation', { name: texts.menu.main }).getByRole('link');

      await expect(items).toHaveText([...links]);
      expect(await items.evaluateAll((all) => all.map((link) => link.getAttribute('href')))).toEqual([
        '#services',
        '#work',
        '#skills',
        '#ask',
        '#certificates',
        '#contact',
        // Articles exist in English only
        '/blog'
      ]);
      await expect(items.last()).toHaveAttribute('hreflang', 'en');
    });

    test('certificates can be filtered, and all shown again', async ({ isMobile, page }) => {
      await page.goto(`/${code}`);
      const section = page.locator('#certificates');
      const choose = async (label: string) => {
        if (isMobile) await section.getByRole('combobox').selectOption({ label });
        else await section.getByRole('button', { exact: true, name: label }).click();
      };

      await choose('React');
      await expect(section.getByText('Certificate 5')).toBeVisible();
      await expect(section.getByText('Certificate 1', { exact: true })).toHaveCount(0);

      await choose(`${texts.certificates.all} 11`);
      await expect(section.getByText('Certificate 1', { exact: true })).toBeVisible();
      await expect(section.getByText(texts.certificates.shown(texts.certificates.all, 4, 11))).toBeAttached();
    });

    test('no English from the code is left', async ({ page }) => {
      await page.goto(`/${code}`);
      await page.getByRole('button', { name: texts.cms.show }).click();
      const shown = await page.evaluate(() =>
        Array.from(document.querySelectorAll('*')).flatMap((element) => [
          ...['alt', 'aria-label', 'content', 'placeholder', 'title'].map((name) => element.getAttribute(name)),
          ...Array.from(element.childNodes).flatMap((node) =>
            node.nodeType === Node.TEXT_NODE ? node.textContent : []
          )
        ])
      );
      const getStrings = (value: unknown): string[] =>
        typeof value === 'object' && value ? Object.values(value).flatMap(getStrings) : [String(value)];
      const own = new Set(getStrings(texts));
      const english = getStrings(TEXTS.en).filter((text) => !own.has(text));

      expect(shown.filter((text) => text?.trim() && english.includes(text.trim()))).toEqual([]);
      await expect(page.locator('#services').getByText(`${texts.cms.block}: `)).toBeVisible();
    });

    test('drawings, the photo and the page itself have translated names', async ({ page }) => {
      await page.goto(`/${code}`);

      await expect(page.getByRole('img', { exact: true, name: texts.drawings['shopify-themes'] })).toBeAttached();
      await expect(page.getByRole('img', { exact: true, name: texts.photo })).toBeVisible();
      await expect(page).toHaveTitle(texts.seo.title);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', texts.seo.description);
    });

    test.describe('on a missing page', () => {
      test.use({ expectErrorPage: true });

      test('the message is translated and leads to the same language', async ({ page }) => {
        await page.goto(`/${code}/nope`);

        await expect(page.getByRole('heading', { level: 1, name: notFound })).toBeVisible();
        await expect(page.getByRole('link', { name: texts.errors.back })).toHaveAttribute('href', `/${code}`);
      });
    });
  });
});

test('publishing in Storyblok refreshes every language', async ({ request }) => {
  const response = await request.post('/api/storyblok-revalidate?secret=e2e-secret', {
    data: { action: 'published', full_slug: 'home' }
  });

  expect(response.status()).toBe(200);
  expect((await response.json()).refreshed).toEqual(expect.arrayContaining(['/', '/sv', '/tl']));
});

const LANGUAGE_NAMES = { en: 'Language', sv: 'Språk', tl: 'Wika' } as const;

// A dropdown in the bar on wide screens, a row in the drawer on phones
const openPicker = async (page: Page, code: LanguageType = 'en') => {
  const menuButton = page.getByRole('button', { exact: true, name: TEXTS[code].menu.open });
  if (await menuButton.isVisible()) await menuButton.click();
  else await page.getByRole('button', { name: `${LANGUAGE_NAMES[code]}: ` }).click();

  return page.getByRole('navigation', { name: LANGUAGE_NAMES[code] }).getByRole('link');
};

const getAttributes = (links: Locator, name: string) =>
  links.evaluateAll((all, attribute) => all.map((link) => link.getAttribute(attribute)), name);

test.describe('language picker', () => {
  test('links to the page in every language and marks the current one', async ({ page }) => {
    await page.goto('/sv');
    const links = await openPicker(page, 'sv');

    await expect(links).toHaveCount(3);
    expect(await getAttributes(links, 'href')).toEqual(['/', '/sv', '/tl']);
    expect(await getAttributes(links, 'hreflang')).toEqual(['en', 'sv', 'tl']);
    expect(await getAttributes(links, 'lang')).toEqual(['en', 'sv', 'tl']);
    expect(await getAttributes(links, 'aria-current')).toEqual([null, 'true', null]);
  });

  test('a click changes the language', async ({ page }) => {
    await page.goto('/');
    await (await openPicker(page)).filter({ hasText: 'Svenska' }).click();

    await expect(page).toHaveURL('/sv');
    await expect(page.locator('html')).toHaveAttribute('lang', 'sv');
  });

  test('works by keyboard', async ({ page }) => {
    await page.goto('/');
    await (await openPicker(page)).last().focus();
    await page.keyboard.press('Enter');

    await expect(page).toHaveURL('/tl');
  });

  test('its links are at least 44px in both directions and have full names', async ({ page }) => {
    await page.goto('/');
    const links = await openPicker(page);
    const sizes = await links.evaluateAll((all) =>
      all.map((link) => [link.getBoundingClientRect().width, link.getBoundingClientRect().height])
    );

    expect(sizes).toHaveLength(3);
    sizes.flat().forEach((size) => expect(size).toBeGreaterThanOrEqual(44));
    await expect(links).toHaveText(['English', 'Svenska', 'Tagalog']);
  });

  test('the links are in the page before anything is opened', async ({ request }) => {
    const html = await (await request.get('/')).text();

    // One in the bar and one in the drawer
    expect(html.match(/<a [^>]*hrefLang="sv"[^>]*href="\/sv"|<a [^>]*href="\/sv"[^>]*hrefLang="sv"/g)).toHaveLength(2);
  });

  test('keeps the section in the address', async ({ page }) => {
    await page.goto('/#work');
    await (await openPicker(page)).filter({ hasText: 'Svenska' }).click();

    await expect(page).toHaveURL('/sv#work');
    await expect(page.locator('#work h2')).toBeInViewport();
  });

  test('a section of a page in English only is left out', async ({ page }) => {
    await page.goto('/work/project#work');
    await (await openPicker(page)).filter({ hasText: 'Svenska' }).click();

    await expect(page).toHaveURL('/sv');
  });

  test('a page in English only leads to the translated homepages', async ({ page }) => {
    await page.goto('/work/project');

    expect(await getAttributes(await openPicker(page), 'href')).toEqual(['/work/project', '/sv', '/tl']);
  });
});

test.describe('language dropdown', () => {
  test.skip(({ isMobile }) => isMobile, 'Phones have a row in the drawer');

  test('closes with Escape, a click outside, the button and Tab', async ({ page }) => {
    await page.goto('/');
    const button = page.getByRole('button', { name: 'Language: English' });
    const list = page.getByRole('navigation', { name: 'Language' });
    const open = async () => {
      await button.click();
      await expect(list).toBeVisible();
      await expect(button).toHaveAttribute('aria-expanded', 'true');
    };
    await expect(list).toBeHidden();

    await open();
    await page.keyboard.press('Tab');
    await expect(list.getByRole('link').first()).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(list).toBeHidden();
    await expect(button).toBeFocused();
    await expect(button).toHaveAttribute('aria-expanded', 'false');

    await open();
    await page.getByRole('heading', { level: 1, name: 'Hero title' }).click();
    await expect(list).toBeHidden();

    await open();
    await button.click();
    await expect(list).toBeHidden();

    await open();
    await list.getByRole('link').last().focus();
    await page.keyboard.press('Tab');
    await expect(list).toBeHidden();
  });

  test('works in the small bar', async ({ page }) => {
    await page.goto('/#work');
    await expect(page.locator('.menu-bar[data-small]')).toBeVisible();
    await (await openPicker(page)).last().click({ trial: true });

    const { bottom, right } = await page
      .getByRole('navigation', { name: 'Language' })
      .evaluate((list) => list.getBoundingClientRect().toJSON());
    expect(right).toBeLessThanOrEqual(1440);
    expect(bottom).toBeLessThanOrEqual(900);
  });
});

(['en', 'sv', 'tl'] as const).forEach((code) => {
  [320, 360, 390, 768, 820, 1024, 1200, 1280, 1920].forEach((width) => {
    test(`the bar in ${code} fits on one line at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ height: 800, width });
      await page.goto(getPath('home', code));
      const tops = await page.locator('.menu-bar :is(a, button):visible').evaluateAll((all) =>
        all.map((link) => {
          const { height, right, top } = link.getBoundingClientRect();
          return { center: Math.round(top + height / 2), isInside: right <= window.innerWidth };
        })
      );

      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      expect(tops.length).toBeGreaterThan(1);
      tops.forEach(({ center, isInside }) => {
        expect(isInside).toBe(true);
        expect(Math.abs(center - tops[0].center)).toBeLessThanOrEqual(1);
      });
      // Nothing runs into its neighbour either
      const overlaps = await page.locator('.menu-bar').evaluate((bar) => bar.scrollWidth > bar.clientWidth);
      expect(overlaps).toBe(false);
    });
  });
});

const ALTERNATES = [
  ['en', 'https://example.test/'],
  ['sv', 'https://example.test/sv'],
  ['tl', 'https://example.test/tl'],
  ['x-default', 'https://example.test/']
];

const getAlternates = (page: Page) =>
  page
    .locator('link[rel="alternate"][hreflang]')
    .evaluateAll((links) => links.map((link) => [link.getAttribute('hreflang'), link.getAttribute('href')]));

[
  { address: 'https://example.test/', locale: 'en_US', path: '/' },
  { address: 'https://example.test/sv', locale: 'sv_SE', path: '/sv' },
  { address: 'https://example.test/sv', locale: 'sv_SE', path: '/sv/home' },
  { address: 'https://example.test/tl', locale: 'tl_PH', path: '/tl' }
].forEach(({ address, locale, path }) => {
  test(`${path} tells search engines about its language`, async ({ page }) => {
    await page.goto(path);

    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', address);
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', address);
    await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute('content', locale);
    expect(await getAlternates(page)).toEqual(ALTERNATES);
  });
});

test('a page in English only has no other languages for search engines', async ({ page }) => {
  await page.goto('/work/project');

  expect(await getAlternates(page)).toEqual([]);
});
