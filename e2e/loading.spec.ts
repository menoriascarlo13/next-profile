import { createServer, Server } from 'node:http';
import type { AddressInfo } from 'node:net';

import { apiPlugin, storyblokInit } from '@storyblok/react';

import type { LanguageType } from '../src/configs/languages';
import getChangedPaths from '../src/custom-data/getChangedPaths';
import sitemapData from '../src/custom-data/sitemapData';
import getPageProps from '../src/page/getPageProps';
import blog from './content/blog.json';
import projectStory from './content/blog/project-story.json';
import home from './content/home.json';
import { expect, test } from './support/test';

// Runs the site's loading code itself, against a server of its own that can fail in ways the shared one can't

type AnswerType = [status: number, body: object];

const STORIES: Record<string, object> = { blog, 'blog/project-story': projectStory, home };

let server: Server;
let requests: URL[];
/** The content of the settings story, by the language asked for. */
let getSettings: ((language: string | null) => object) | undefined;
let getFailure: (name: string) => AnswerType | undefined;

// `list`, or the slug of a story
const getName = ({ pathname }: URL) => pathname.replace(/^\/v2\/cdn\/stories\/?/, '') || 'list';
const getNames = () => requests.map(getName).sort();

test.beforeAll(async () => {
  server = createServer((req, res) => {
    const url = new URL(req.url ?? '', 'http://localhost');
    const name = getName(url);
    const settings = name === 'settings' && getSettings?.(url.searchParams.get('language'));
    const story = settings ? { content: { component: 'site_settings', ...settings }, id: 77 } : STORIES[name];
    const found: AnswerType = story ? [200, { cv: 1, story }] : [404, { error: 'Not found' }];
    const list: AnswerType = [200, { cv: 1, stories: [projectStory] }];
    requests.push(url);
    const [status, body] = getFailure(name) ?? (name === 'list' ? list : found);
    res.writeHead(status, { 'Content-Type': 'application/json', total: '1' });
    res.end(JSON.stringify(body));
  });
  await new Promise<void>((resolve) => {
    server.listen(0, resolve);
  });
  const { port } = server.address() as AddressInfo;
  storyblokInit({
    accessToken: 'test',
    apiOptions: { endpoint: `http://localhost:${port}/v2` },
    bridge: false,
    use: [apiPlugin]
  });
});

test.afterAll(() => {
  server.close();
});

test.beforeEach(() => {
  requests = [];
  getSettings = undefined;
  getFailure = () => undefined;
});

const loadPage = (slug?: string, language: LanguageType = 'en') =>
  getPageProps({ language, params: slug ? { slug: slug.split('/') } : undefined });

['list', 'blog', 'home', 'settings'].forEach((name) => {
  test(`an article is an error, not a page with parts missing, when "${name}" fails`, async () => {
    getFailure = (asked) => (asked === name ? [500, { error: 'Outage' }] : undefined);

    await expect(loadPage('blog/project-story')).rejects.toBeTruthy();
  });
});

test('a page is loaded again when Storyblok gets too many requests', async () => {
  const refused = new Set<string>();
  getFailure = (name) => {
    if (refused.has(name)) return undefined;
    refused.add(name);

    return [429, { error: 'Too Many Requests' }];
  };

  const props = await loadPage('blog/project-story');
  expect(props?.story?.content.component).toBe('article');
  expect(props?.hasBlog).toBe(true);
  expect(props?.home?.sections.length).toBeGreaterThan(0);
});

test('the sitemap is loaded again when Storyblok gets too many requests', async () => {
  let isRefused = false;
  getFailure = () => {
    if (isRefused) return undefined;
    isRefused = true;

    return [429, { error: 'Too Many Requests' }];
  };

  expect((await sitemapData()).length).toBeGreaterThan(0);
});

const getMenu = async (item: object, language?: LanguageType) => {
  getSettings = () => ({ menu: [{ _uid: 'i', component: 'menu_item', label: 'Page', ...item }] });

  return (await loadPage('home', language))?.settings?.menu[0];
};

test('a site without a settings story has no settings', async () => {
  expect((await loadPage('home'))?.settings).toBeNull();
});

test('a settings story without a menu has an empty one', async () => {
  getSettings = () => ({});

  expect((await loadPage('home'))?.settings).toEqual({ id: 77, menu: [] });
});

test('a menu link has only what the menu needs', async () => {
  expect(await getMenu({ label: '  Work ', section: 'projects' })).toEqual({
    href: null,
    hrefLang: null,
    label: 'Work',
    section: 'projects'
  });
  expect(await getMenu({ label: undefined })).toEqual({ href: null, hrefLang: null, label: '', section: null });
  expect(await getMenu({ label: '   ' })).toMatchObject({ label: '' });
});

test('a menu link leads to a page in the language of the visitor, when there is one', async () => {
  const blogLink = { link: { cached_url: 'blog/', linktype: 'story' } };
  const homeLink = { link: { anchor: 'part', cached_url: 'home', linktype: 'story' } };

  expect(await getMenu(blogLink)).toMatchObject({ href: '/blog', hrefLang: null });
  expect(await getMenu(blogLink, 'sv')).toMatchObject({ href: '/blog', hrefLang: 'en' });
  expect(await getMenu(blogLink, 'tl')).toMatchObject({ href: '/blog', hrefLang: 'en' });
  expect(await getMenu(homeLink)).toMatchObject({ href: '/#part', hrefLang: null });
  expect(await getMenu(homeLink, 'sv')).toMatchObject({ href: '/sv#part', hrefLang: null });
});

test('a menu link never has an unsafe address', async () => {
  // eslint-disable-next-line no-script-url
  const url = 'javascript:alert(1)';

  expect(await getMenu({ link: { cached_url: url, linktype: 'url', url } })).toMatchObject({ href: null });
  expect(await getMenu({ link: { cached_url: 'example.com', linktype: 'url' } })).toMatchObject({
    href: 'https://example.com',
    hrefLang: null
  });
});

test('the labels of the menu are translated, or in English', async () => {
  expect(await getMenu({ label: 'Work' }, 'tl')).toMatchObject({ label: 'Gawa' });
  expect(await getMenu({ label: 'Not translated' }, 'tl')).toMatchObject({ label: 'Not translated' });

  getSettings = (language) => ({
    menu: [
      { _uid: 'a', component: 'menu_item', label: language === 'sv' ? 'Projekt' : 'Work' },
      { _uid: 'b', component: 'menu_item', label: language === 'sv' ? '' : 'Skills' }
    ]
  });
  expect((await loadPage('home', 'sv'))?.settings?.menu.map(({ label }) => label)).toEqual(['Projekt', 'Skills']);
});

test('a story that is not a page is a 404', async () => {
  getSettings = () => ({ menu: [] });

  expect(await loadPage('settings')).toBeNull();
});

test('the homepage and the blog are refreshed when the list of pages fails', async () => {
  getFailure = (name) => (name === 'list' ? [500, { error: 'Outage' }] : undefined);

  expect(await getChangedPaths({ full_slug: 'settings' })).toEqual({
    failed: ['/settings'],
    paths: ['/', '/sv', '/tl', '/blog']
  });
  // The pages and the articles. The second request can still be on its way, and must not arrive in the next test.
  await expect.poll(() => requests.length).toBe(2);
});

test('a story that does not exist is asked for once', async () => {
  expect(await loadPage('nope')).toBeNull();
  expect(getNames()).toEqual(['nope']);
});

test('only a page with a list loads every article', async () => {
  await loadPage('blog/project-story');
  expect(getNames()).toEqual(['blog', 'blog/project-story', 'home', 'list', 'settings']);
  expect(requests.find((url) => getName(url) === 'list')?.searchParams.get('per_page')).toBe('1');

  requests = [];
  const props = await loadPage('blog');
  // The blog page itself shows that it exists
  expect(getNames()).toEqual(['blog', 'home', 'list', 'settings']);
  expect(requests.find((url) => getName(url) === 'list')?.searchParams.get('per_page')).toBe('100');
  expect(props?.articles).toHaveLength(1);
});

// Storyblok's address is made from the slug, so these could replace the token or leave the list of stories
[
  'home?token=other&version=published#',
  'home#',
  'blog/../home',
  'blog/.\t./home',
  'home%3Ftoken=other',
  'a\\b'
].forEach((slug) => {
  test(`an address with ${JSON.stringify(slug)} is a 404, and never sent to Storyblok`, async () => {
    expect(await loadPage(slug)).toBeNull();
    expect(requests).toEqual([]);
  });
});

test('an address that would replace the token is a 404 on the site', async ({ request }) => {
  const response = await request.get('/home%3Ftoken=other%26version=published%23');

  expect(response.status()).toBe(404);
});
