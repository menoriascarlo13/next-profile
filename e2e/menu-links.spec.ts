import type { LinkedSectionType, PageSectionType } from '../src/configs/menu';
import getMenuLinks from '../src/tools/getMenuLinks';
import type { MenuLinkType } from '../src/types/PagePropType';
import { expect, test } from './support/test';

const SERVICES: PageSectionType = { anchor: 'services', label: 'Services', name: 'services' };
const PROJECTS: PageSectionType = { anchor: 'work', label: 'Work', name: 'projects' };
const EXPERIENCE: PageSectionType = { anchor: 'experience', label: null, name: 'experience' };
const ARTICLES: PageSectionType = { anchor: 'articles', label: null, name: 'article_list' };
const HOME = [SERVICES, PROJECTS, EXPERIENCE, ARTICLES];

type OptionsType = Partial<Parameters<typeof getMenuLinks>[0]>;

const getLinks = (options: OptionsType) =>
  getMenuLinks({
    blogLabel: 'Blog',
    hasBlog: true,
    home: null,
    language: 'en',
    sections: HOME,
    settings: null,
    slug: 'home',
    ...options
  });
const getHrefs = (options: OptionsType) => getLinks(options).map(({ href }) => href);

const toSection = (section: LinkedSectionType, label: string = section): MenuLinkType => ({
  href: null,
  hrefLang: null,
  label,
  section
});
const toAddress = (href: string | null, label = 'Page'): MenuLinkType => ({
  href,
  hrefLang: null,
  label,
  section: null
});
const getSettings = (...menu: MenuLinkType[]) => ({ id: 1, menu });

const ON_OTHER_PAGE = { home: { contact: null, sections: HOME }, sections: [], slug: 'about' };

[null, getSettings()].forEach((settings) => {
  test.describe(settings ? 'with an empty menu' : 'without settings', () => {
    test('the homepage has a link for each section with a label, and the blog', () => {
      expect(getLinks({ settings }).map(({ anchor, href, label }) => [anchor, href, label])).toEqual([
        ['services', '#services', 'Services'],
        ['work', '#work', 'Work'],
        [undefined, '/blog', 'Blog']
      ]);
      expect(getHrefs({ hasBlog: false, settings })).toEqual(['#services', '#work']);
    });

    test("a page without sections has the homepage's, in its language", () => {
      expect(getHrefs({ ...ON_OTHER_PAGE, settings })).toEqual(['/#services', '/#work', '/blog']);
      expect(getHrefs({ ...ON_OTHER_PAGE, language: 'sv', settings })).toEqual(['/sv#services', '/sv#work', '/blog']);
    });

    test('a page with sections has its own', () => {
      expect(getHrefs({ ...ON_OTHER_PAGE, sections: [PROJECTS], settings })).toEqual(['#work', '/blog']);
    });

    test('the blog link says that it is in English', () => {
      expect(getLinks({ settings }).pop()?.hrefLang).toBeUndefined();
      expect(getLinks({ language: 'sv', settings }).pop()?.hrefLang).toBe('en');
    });
  });
});

test.describe('a menu of its own', () => {
  test('keeps its order and labels, and adds nothing', () => {
    const settings = getSettings(
      toSection('projects', 'My work'),
      toAddress('https://example.com', 'Example'),
      toSection('experience', 'Path'),
      toSection('services', 'What I do')
    );

    expect(getLinks({ settings }).map(({ href, label }) => [label, href])).toEqual([
      ['My work', '#work'],
      ['Example', 'https://example.com'],
      ['Path', '#experience'],
      ['What I do', '#services']
    ]);
  });

  test("leads to the homepage's sections from every other page, also one with the same section", () => {
    const settings = getSettings(toSection('projects'));

    expect(getLinks({ settings })[0].anchor).toBe('work');
    [[], [PROJECTS]].forEach((sections) => {
      const [link] = getLinks({ ...ON_OTHER_PAGE, sections, settings });
      expect(link.href).toBe('/#work');
      expect(link.anchor).toBeUndefined();
    });
    expect(getHrefs({ ...ON_OTHER_PAGE, language: 'tl', settings })).toEqual(['/tl#work']);
  });

  test('passes on the language of a page', () => {
    const settings = getSettings({ ...toAddress('/about'), hrefLang: 'en' });

    expect(getLinks({ settings })[0].hrefLang).toBe('en');
  });

  test('the blog and its articles on the homepage are linked once there are any', () => {
    const settings = getSettings(toAddress('/blog'), toAddress('/blog#more', 'More'), toSection('article_list'));

    expect(getHrefs({ settings })).toEqual(['/blog', '/blog#more', '#articles']);
    expect(getHrefs({ hasBlog: false, settings })).toEqual([]);
  });

  [
    { item: toSection('contact'), name: 'a section that the homepage does not have' },
    { item: { ...toAddress('/about'), section: 'gone' }, name: 'an unknown section, also with an address' },
    { item: toAddress('/about', ''), name: 'no label' },
    { item: toAddress(null), name: 'no address' }
  ].forEach(({ item, name }) => {
    test(`hides a link with ${name}`, () => {
      expect(getHrefs({ settings: getSettings(item, toSection('services')) })).toEqual(['#services']);
      expect(getHrefs({ settings: getSettings(item) })).toEqual([]);
    });
  });

  test('shows two links to the same place once', () => {
    const settings = getSettings(toSection('services', 'First'), toSection('services', 'Second'));

    expect(getLinks({ settings }).map(({ label }) => label)).toEqual(['First']);
  });
});
