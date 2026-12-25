import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';

import launch1 from './launch-1-home.json';

type Component = { [key: string]: any; name: string; schema: Record<string, any> };

const FIELD = { pos: 0, type: 'text' };

const getComponents = (body: object): Component[] => [
  { id: 1, name: 'page', schema: { body: { pos: 0, type: 'bloks', ...body } } },
  ...['button', 'card', 'certificates', 'contact', 'experience', 'hero', 'showcase'].map((name, index) => ({
    id: index + 2,
    name,
    schema: { existing: FIELD }
  }))
];

/** Stands in for Storyblok's Management API and keeps what it is sent, so the setup script can run twice. */
const startFakeStoryblok = async (body: object = {}) => {
  const state = {
    assets: [] as { filename: string; id: number }[],
    components: getComponents(body),
    story: structuredClone(launch1) as any,
    writes: [] as string[]
  };

  const getResponse = (method: string, url: URL, data: any, origin: string): any => {
    const path = url.pathname.replace(/^\/v1\/spaces\/1015545/, '');
    if (method !== 'GET') state.writes.push(`${method} ${path}`);

    if (method === 'GET' && path === '/components/') return { components: state.components };
    if (method === 'GET' && path === '/stories/') return { stories: [{ full_slug: 'home', id: 7 }] };
    if (method === 'GET' && path === '/stories/7') return { story: state.story };
    if (method === 'GET' && path === '/assets/') {
      const search = url.searchParams.get('search') ?? '';
      return { assets: state.assets.filter(({ filename }) => filename.includes(search)) };
    }
    if (method === 'POST' && path === '/components/') {
      state.components.push({ ...data.component, id: state.components.length + 1 });
      return {};
    }
    if (method === 'PUT' && path.startsWith('/components/')) {
      const index = state.components.findIndex(({ id }) => id === data.component.id);
      state.components[index] = data.component;
      return {};
    }
    if (method === 'POST' && path === '/assets/') {
      const id = state.assets.length + 500;
      const filename = `//s3.amazonaws.com/a-us.storyblok.com/f/1015545/${data.size}/${id}/${data.filename}`;
      state.assets.push({ filename, id });
      return { fields: { key: data.filename }, post_url: `${origin}/upload` };
    }
    if (method === 'POST' && url.pathname === '/upload') return {};
    if (method === 'PUT' && path === '/stories/7') {
      if (data.publish) throw new Error('The script must never publish');
      state.story = { ...state.story, ...data.story, unpublished_changes: true };
      return {};
    }
    return null;
  };

  const server = createServer((req, res) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => {
      const text = Buffer.concat(chunks).toString();
      const origin = `http://${req.headers.host}`;
      const url = new URL(req.url ?? '/', origin);
      const isAllowed = url.pathname === '/upload' || req.headers.authorization === 'test-token';
      const isJson = req.headers['content-type'] === 'application/json';
      const response = isAllowed
        ? getResponse(req.method ?? 'GET', url, isJson && text ? JSON.parse(text) : null, origin)
        : null;

      res.writeHead(response ? 200 : 401, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(response ?? { error: 'Unauthorized' }));
    });
  });
  await new Promise<void>((resolve) => {
    server.listen(0, 'localhost', resolve);
  });

  return {
    close: () => server.close(),
    state,
    url: `http://localhost:${(server.address() as AddressInfo).port}/v1`
  };
};

export default startFakeStoryblok;
