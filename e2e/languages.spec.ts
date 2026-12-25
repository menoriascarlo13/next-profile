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
  await expect(page.locator('#certificates')).toContainText('Certificate 1');
  await expect(page.locator('#certificates')).not.toContainText('Certificate 1 (tl)');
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
    links: ['Tjänster', 'Projekt', 'Kompetens', 'Fråga', 'Certifikat', 'Kontakt'],
    menu: 'Meny',
    notFound: '404 - Sidan hittades inte'
  },
  {
    close: 'Isara',
    code: 'tl',
    links: ['Mga serbisyo', 'Mga gawa', 'Mga kasanayan', 'Magtanong', 'Mga sertipiko', 'Kontak'],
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
        '#contact'
      ]);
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

      expect(shown.filter((text) => text && english.includes(text.trim()))).toEqual([]);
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
  const response = await request.get('/api/storyblok-revalidate');

  expect(await response.text()).toBe('Success!');
});
