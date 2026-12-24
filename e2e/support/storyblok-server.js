// Stands in for the Storyblok API: serves the stories saved in e2e/content.
const { readdir, readFile } = require('node:fs/promises');
const { createServer } = require('node:http');
const path = require('node:path');

const CONTENT_DIR = path.join(__dirname, '../content');
const STORIES_PATH = '/v2/cdn/stories/';
const PORT = 4010;

const getStory = async (slug) => {
  const file = path.join(CONTENT_DIR, `${slug}.json`);

  if (!file.startsWith(CONTENT_DIR + path.sep)) return null;

  try {
    return JSON.parse(await readFile(file, 'utf8'));
  } catch (error) {
    // Only a missing file is a 404; a broken one should be noticed
    if (error.code === 'ENOENT') return null;
    throw error;
  }
};

const getStories = async ({ contentType, page, perPage }) => {
  const files = (await readdir(CONTENT_DIR, { recursive: true })).filter((file) => file.endsWith('.json')).sort();
  const stories = (await Promise.all(files.map((file) => getStory(file.slice(0, -'.json'.length))))).filter(
    ({ content }) => !contentType || content.component === contentType
  );

  return { stories: stories.slice((page - 1) * perPage, page * perPage), total: stories.length };
};

const getResponse = async ({ pathname, searchParams }) => {
  if (pathname === '/health') return [200, { ok: true }];
  const isList = pathname === STORIES_PATH.slice(0, -1);
  if (!isList && !pathname.startsWith(STORIES_PATH)) return [404, { error: 'Not found' }];

  // Visitors must never be shown unpublished content
  if (searchParams.get('version') !== 'published') return [400, { error: 'Only published stories are served' }];

  if (isList) {
    const { stories, total } = await getStories({
      contentType: searchParams.get('content_type'),
      page: Number(searchParams.get('page') || 1),
      perPage: Number(searchParams.get('per_page') || 25)
    });
    return [200, { cv: 1, stories }, { total }];
  }

  const slug = decodeURIComponent(pathname.slice(STORIES_PATH.length));
  if (slug === 'outage') return [500, { error: 'Simulated outage' }];

  const story = await getStory(slug);
  return story ? [200, { cv: 1, story }] : [404, { error: 'This record could not be found' }];
};

createServer(async (req, res) => {
  let status;
  let body;
  let headers;

  try {
    [status, body, headers] = await getResponse(new URL(req.url, 'http://localhost'));
  } catch (error) {
    console.error(`Unable to serve ${req.url}:`, error);
    [status, body] = [500, { error: 'Invalid test content' }];
  }

  res.writeHead(status, { 'Content-Type': 'application/json', ...headers });
  res.end(JSON.stringify(body));
}).listen(PORT);
