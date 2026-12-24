// Stands in for the Storyblok API: serves the stories saved in e2e/content.
const { readFile } = require('node:fs/promises');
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

const getResponse = async ({ pathname, searchParams }) => {
  if (pathname === '/health') return [200, { ok: true }];
  if (!pathname.startsWith(STORIES_PATH)) return [404, { error: 'Not found' }];

  // Visitors must never be shown unpublished content
  if (searchParams.get('version') !== 'published') return [400, { error: 'Only published stories are served' }];

  const slug = decodeURIComponent(pathname.slice(STORIES_PATH.length));
  if (slug === 'outage') return [500, { error: 'Simulated outage' }];

  const story = await getStory(slug);
  return story ? [200, { cv: 1, story }] : [404, { error: 'This record could not be found' }];
};

createServer(async (req, res) => {
  let status;
  let body;

  try {
    [status, body] = await getResponse(new URL(req.url, 'http://localhost'));
  } catch (error) {
    console.error(`Unable to serve ${req.url}:`, error);
    [status, body] = [500, { error: 'Invalid test content' }];
  }

  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body));
}).listen(PORT);
