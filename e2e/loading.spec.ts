import { createServer, Server } from 'node:http';
import type { AddressInfo } from 'node:net';

import { apiPlugin, storyblokInit } from '@storyblok/react';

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
let getFailure: (name: string) => AnswerType | undefined;

// `list`, or the slug of a story
const getName = ({ pathname }: URL) => pathname.replace(/^\/v2\/cdn\/stories\/?/, '') || 'list';
const getNames = () => requests.map(getName).sort();

test.beforeAll(async () => {
  server = createServer((req, res) => {
    const url = new URL(req.url ?? '', 'http://localhost');
    const name = getName(url);
    const story = STORIES[name];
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
  getFailure = () => undefined;
});

const loadPage = (slug?: string) =>
  getPageProps({ language: 'en', params: slug ? { slug: slug.split('/') } : undefined });

['list', 'blog', 'home'].forEach((name) => {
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

test('a story that does not exist is asked for once', async () => {
  expect(await loadPage('nope')).toBeNull();
  expect(getNames()).toEqual(['nope']);
});

test('only a page with a list loads every article', async () => {
  await loadPage('blog/project-story');
  expect(getNames()).toEqual(['blog', 'blog/project-story', 'home', 'list']);
  expect(requests.find((url) => getName(url) === 'list')?.searchParams.get('per_page')).toBe('1');

  requests = [];
  const props = await loadPage('blog');
  // The blog page itself shows that it exists
  expect(getNames()).toEqual(['blog', 'home', 'list']);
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
