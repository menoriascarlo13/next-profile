import { execFile } from 'node:child_process';
import { createServer, RequestListener } from 'node:http';
import { AddressInfo } from 'node:net';
import path from 'node:path';
import { promisify } from 'node:util';

import { expect, test } from '@playwright/test';

const TOKEN = 'secret-token';

// Prints the error as a log would show it, with everything inside it
const LOAD = `
  import { inspect } from 'node:util';
  import getStoryblokClient from './src/services/storyblok.ts';

  const start = Date.now();
  const error = await getStoryblokClient().stories.get('home').then(() => 'no error', (reason) => reason);
  console.log(JSON.stringify({ log: inspect(error, { depth: 5 }), seconds: (Date.now() - start) / 1000 }));
  process.exit();
`;

/** Loads a story from a server that misbehaves. */
const loadFrom = async (listener: RequestListener): Promise<{ log: string; seconds: number }> => {
  const server = createServer(listener);
  await new Promise<void>((resolve) => {
    server.listen(0, resolve);
  });

  try {
    const { stdout } = await promisify(execFile)(process.execPath, ['--input-type=module', '--eval', LOAD], {
      cwd: path.join(__dirname, '../..'),
      env: {
        ...process.env,
        NEXT_PUBLIC_STORYBLOK_TOKEN: TOKEN,
        STORYBLOK_API_URL: `http://localhost:${(server.address() as AddressInfo).port}`
      },
      timeout: 25_000
    });

    return JSON.parse(stdout);
  } finally {
    server.closeAllConnections();
    server.close();
  }
};

test('a long wait asked for by Storyblok is cut short', async () => {
  const { log, seconds } = await loadFrom((_, res) => {
    res.writeHead(429, { 'Retry-After': '60' });
    res.end('{}');
  });

  expect(log).toContain('status: 429');
  expect(seconds).toBeLessThan(10);
});

test('a server that never answers is given up on, without the token in the error', async () => {
  const { log, seconds } = await loadFrom(() => {});

  expect(log).toContain('timed out');
  expect(log).not.toContain(TOKEN);
  expect(seconds).toBeLessThan(12);
});
