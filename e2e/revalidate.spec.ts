import type { APIRequestContext } from '@playwright/test';

import { expect, test } from './support/test';

const ROUTE = '/api/storyblok-revalidate';
const ROUTE_WITH_SECRET = `${ROUTE}?secret=e2e-secret`;
const STORIES = 'http://localhost:4010/test/stories';

// Desktop and mobile run at the same time, so each has its own stories
const getSlug = (name: string) => `refresh-${name}-${test.info().project.name}`;

const putStory = async (request: APIRequestContext, slug: string, title: string) => {
  const response = await request.put(`${STORIES}/${slug}`, {
    data: {
      content: { _uid: slug, body: [{ _uid: `${slug}-headline`, component: 'headline', title }], component: 'page' },
      full_slug: slug,
      id: 900,
      name: title
    }
  });
  expect(response.status()).toBe(200);
};

const getText = async (request: APIRequestContext, slug: string) => (await request.get(`/${slug}`)).text();
const getStatus = async (request: APIRequestContext, slug: string) => (await request.get(`/${slug}`)).status();

test('refuses a wrong or missing secret', async ({ request }) => {
  expect((await request.post(ROUTE)).status()).toBe(401);
  expect((await request.post(`${ROUTE}?secret=wrong`)).status()).toBe(401);
  expect((await request.post(`${ROUTE}?secret=e2e-secret&secret=e2e-secret`)).status()).toBe(401);
});

test('refuses other methods', async ({ request }) => {
  const response = await request.get(ROUTE_WITH_SECRET);

  expect(response.status()).toBe(405);
  expect(response.headers().allow).toBe('POST');
});

test('refuses everything on a site without a secret', async ({ request }) => {
  const site = 'http://localhost:3211';

  expect((await request.post(`${site}${ROUTE}`)).status()).toBe(401);
  expect((await request.post(`${site}${ROUTE}?secret=`)).status()).toBe(401);
});

test('a changed story shows after it is refreshed', async ({ request }) => {
  const slug = getSlug('changed');
  await putStory(request, slug, 'Text before');
  expect(await getText(request, slug)).toContain('Text before');

  await putStory(request, slug, 'Text after');
  expect(await getText(request, slug)).toContain('Text before');

  const response = await request.post(ROUTE_WITH_SECRET, { data: { action: 'published', full_slug: slug } });
  expect(response.status()).toBe(200);
  expect(await getText(request, slug)).toContain('Text after');
});

test('a moved story leaves its old address and shows at the new one', async ({ request }) => {
  const oldSlug = getSlug('old');
  const newSlug = getSlug('new');
  await putStory(request, oldSlug, 'Moved text');
  expect(await getStatus(request, oldSlug)).toBe(200);
  expect(await getStatus(request, newSlug)).toBe(404);

  await request.delete(`${STORIES}/${oldSlug}`);
  await putStory(request, newSlug, 'Moved text');
  const response = await request.post(ROUTE_WITH_SECRET, {
    data: { action: 'moved', full_slug: newSlug, old_full_slug: oldSlug }
  });

  expect(response.status()).toBe(200);
  expect(await getStatus(request, oldSlug)).toBe(404);
  expect(await getText(request, newSlug)).toContain('Moved text');
});

test("a folder's start page is refreshed at its address without a slash", async ({ request }) => {
  const response = await request.post(ROUTE_WITH_SECRET, { data: { full_slug: 'work/project/' } });

  expect((await response.json()).refreshed).toEqual(['/', '/sv', '/tl', '/blog', '/work/project']);
});

[{}, { full_slug: 5 }, { full_slug: '' }].forEach((data) => {
  test(`a message with ${JSON.stringify(data)} refreshes the homepage and the blog`, async ({ request }) => {
    const response = await request.post(ROUTE_WITH_SECRET, { data });

    expect(response.status()).toBe(200);
    expect((await response.json()).refreshed).toEqual(['/', '/sv', '/tl', '/blog']);
  });
});

[{ full_slug: 'settings' }, { full_slug: 'other-settings', old_full_slug: 'settings' }].forEach((data) => {
  test(`the settings refresh every page, with ${JSON.stringify(data)}`, async ({ request }) => {
    const response = await request.post(ROUTE_WITH_SECRET, { data });
    const { refreshed } = await response.json();

    expect(response.status()).toBe(200);
    expect(refreshed).toEqual(
      expect.arrayContaining(['/', '/sv', '/tl', '/blog', '/work/project', '/blog/project-story', '/q&a'])
    );
    expect(refreshed).not.toContain('/settings');
    expect(new Set(refreshed).size).toBe(refreshed.length);
    // These are only for the other sites, which share their saved pages with this one
    ['/no-key', '/long-menu', '/no-articles'].forEach((path) => expect(refreshed).not.toContain(path));
  });
});

test('one page that fails is reported and does not stop the others', async ({ request }) => {
  const slug = getSlug('beside-outage');
  await putStory(request, slug, 'Text before');
  expect(await getText(request, slug)).toContain('Text before');
  await putStory(request, slug, 'Text after');

  const response = await request.post(ROUTE_WITH_SECRET, { data: { full_slug: 'outage', old_full_slug: slug } });

  expect(response.status()).toBe(500);
  expect(await response.json()).toEqual({ failed: ['/outage'] });
  expect(await getText(request, slug)).toContain('Text after');
});
