// Stands in for the Storyblok API: serves the stories saved in e2e/content.
const { readdir, readFile } = require('node:fs/promises');
const { createServer } = require('node:http');
const path = require('node:path');

const CONTENT_DIR = path.join(__dirname, '../content');
// Only what differs from the published stories
const DRAFTS_DIR = path.join(__dirname, '../content-drafts');
const PREVIEW_TOKEN = 'e2e-preview';
const STORIES_PATH = '/v2/cdn/stories/';
const TEST_PATH = '/test/stories/';
const PORT = Number(process.env.PORT || 4010);
// Slugs this server pretends not to have
const MISSING_STORIES = (process.env.MISSING_STORIES ?? '').split(',');

// Only for the other sites. They share their saved pages with the first one, which must not find and refresh these.
const UNLISTED_STORIES = ['long-menu', 'no-articles', 'no-key'];
// Another file in this folder for the settings of the whole site
const { SETTINGS_FILE } = process.env;

// Stories a test saved or deleted while running, by slug. A deleted one is null.
const changedStories = new Map();

// As the real API does: a folder's start page is at `blog` and at `blog/`
const readStory = async (folder, slug) => {
  const file = path.join(folder, `${slug}.json`);

  if (!file.startsWith(folder + path.sep)) return null;

  try {
    return JSON.parse(await readFile(file, 'utf8'));
  } catch (error) {
    // Only a missing file is a 404; a broken one should be noticed
    if (error.code === 'ENOENT') return null;
    throw error;
  }
};

const getStory = async (address, isDraft) => {
  const slug = address.replace(/\/$/, '');
  if (MISSING_STORIES.includes(slug)) return null;
  if (SETTINGS_FILE && slug === 'settings') return readStory(__dirname, SETTINGS_FILE);
  if (changedStories.has(slug)) return changedStories.get(slug);

  return (isDraft && (await readStory(DRAFTS_DIR, slug))) || readStory(CONTENT_DIR, slug);
};

// As the real API does: only Swedish exists, and an emptied translation is an empty text
const translate = (value, language) => {
  if (Array.isArray(value)) return value.map((item) => translate(item, language));
  if (typeof value !== 'object' || value === null) return value;

  return Object.fromEntries(
    Object.entries(value)
      .filter(([key]) => !key.includes('__i18n__'))
      .map(([key, item]) => [key, translate(value[`${key}__i18n__${language}`] ?? item, language)])
  );
};

const getTranslation = (story, language) =>
  language === 'sv'
    ? { ...translate(story, language), full_slug: `sv/${story.full_slug}`, lang: 'sv' }
    : { ...translate(story), lang: 'default' };

const leaveOut = ({ content, ...story }, fields) => ({
  ...story,
  content: Object.fromEntries(Object.entries(content).filter(([key]) => !fields.includes(key)))
});

const getStories = async ({ contentType, isDraft, page, perPage }) => {
  const folders = isDraft ? [CONTENT_DIR, DRAFTS_DIR] : [CONTENT_DIR];
  const names = (await Promise.all(folders.map((folder) => readdir(folder, { recursive: true })))).flat();
  const files = [...new Set(names)]
    .filter((file) => file.endsWith('.json') && !UNLISTED_STORIES.includes(file.slice(0, -'.json'.length)))
    .sort();
  const stories = (await Promise.all(files.map((file) => getStory(file.slice(0, -'.json'.length), isDraft)))).filter(
    (story) => story && (!contentType || story.content.component === contentType)
  );

  return { stories: stories.slice((page - 1) * perPage, page * perPage), total: stories.length };
};

const readJson = async (req) => {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);

  return JSON.parse(Buffer.concat(chunks).toString());
};

const changeStory = async (req, slug) => {
  if (req.method !== 'PUT' && req.method !== 'DELETE') return [405, { error: 'Method not allowed' }];
  changedStories.set(slug, req.method === 'PUT' ? await readJson(req) : null);

  return [200, { ok: true }];
};

const getResponse = async (req) => {
  const { pathname, searchParams } = new URL(req.url, 'http://localhost');
  if (pathname === '/health') return [200, { ok: true }];
  if (pathname.startsWith(TEST_PATH)) {
    return changeStory(req, decodeURIComponent(pathname.slice(TEST_PATH.length)));
  }
  const isList = pathname === STORIES_PATH.slice(0, -1);
  if (!isList && !pathname.startsWith(STORIES_PATH)) return [404, { error: 'Not found' }];

  // Visitors must never be shown unpublished content
  const isDraft = searchParams.get('version') !== 'published';
  if (isDraft && searchParams.get('token') !== PREVIEW_TOKEN) {
    return [400, { error: 'Only published stories are served' }];
  }

  if (isList) {
    const excluded = (searchParams.get('excluding_fields') ?? '').split(',');
    const { stories, total } = await getStories({
      contentType: searchParams.get('content_type'),
      isDraft,
      page: Number(searchParams.get('page') || 1),
      perPage: Number(searchParams.get('per_page') || 25)
    });
    return [200, { cv: 1, stories: stories.map((story) => leaveOut(getTranslation(story), excluded)) }, { total }];
  }

  const slug = decodeURIComponent(pathname.slice(STORIES_PATH.length));
  if (slug === 'outage') return [500, { error: 'Simulated outage' }];

  const story = await getStory(slug, isDraft);
  return story
    ? [200, { cv: 1, story: getTranslation(story, searchParams.get('language')) }]
    : [404, { error: 'This record could not be found' }];
};

createServer(async (req, res) => {
  let status;
  let body;
  let headers;

  try {
    [status, body, headers] = await getResponse(req);
  } catch (error) {
    console.error(`Unable to serve ${req.url}:`, error);
    [status, body] = [500, { error: 'Invalid test content' }];
  }

  res.writeHead(status, { 'Content-Type': 'application/json', ...headers });
  res.end(JSON.stringify(body));
}).listen(PORT);
