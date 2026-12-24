import { execFile } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

import { expect, test } from '@playwright/test';

import startFakeStoryblok from './fake-storyblok';

const SCRIPT = path.join(__dirname, '../../scripts/storyblok-types/index.mjs');

type Result = { code: number; output: string };

// Everything the script could reach is set here, so a real token in .env.local is never used
const runTypes = (url: string, typesDir: string, token = 'test-token') =>
  new Promise<Result>((resolve) => {
    const env = {
      ...process.env,
      STORYBLOK_MANAGEMENT_API_URL: url,
      STORYBLOK_PERSONAL_ACCESS_TOKEN: token,
      STORYBLOK_TYPES_DIR: typesDir
    };
    execFile(process.execPath, [SCRIPT], { env }, (error, stdout, stderr) => {
      resolve({ code: Number(error?.code ?? 0), output: stdout + stderr });
    });
  });

test.describe('storyblok:types', () => {
  let storyblok: Awaited<ReturnType<typeof startFakeStoryblok>>;

  test.beforeEach(async () => {
    storyblok = await startFakeStoryblok({ component_whitelist: ['hero'], restrict_components: true });
  });
  test.afterEach(() => storyblok.close());

  test('writes a type for every block without changing Storyblok', async () => {
    // The first run installs the Storyblok CLI
    test.setTimeout(180_000);
    storyblok.state.components.push({ id: 9, name: 'logo', schema: { image: { pos: 0, type: 'asset' } } });
    const typesDir = test.info().outputPath('types');
    const { code, output } = await runTypes(storyblok.url, typesDir);

    expect(output).toContain('9 blocks');
    expect(output).not.toContain('test-token');
    expect(code).toBe(0);
    expect(storyblok.state.writes).toEqual([]);

    const types = await readFile(path.join(typesDir, 'components.d.ts'), 'utf8');
    expect(types).toContain("from './storyblok.d.ts'");
    expect(types).toContain('export interface CertificatesBlok {\n  existing?: string;');
    expect(types).toContain('body?: HeroBlok[];');
    expect(await readFile(path.join(typesDir, 'storyblok.d.ts'), 'utf8')).toContain('StoryblokAsset');
  });

  test('keeps the types it has when Storyblok refuses', async () => {
    const typesDir = test.info().outputPath('types');
    const file = path.join(typesDir, 'components.d.ts');
    await mkdir(typesDir, { recursive: true });
    await writeFile(file, 'old');
    const { code, output } = await runTypes(storyblok.url, typesDir, 'wrong-token');

    expect(code).toBe(1);
    expect(output).toContain('Storyblok answered 401');
    expect(output).not.toContain('wrong-token');
    expect(await readFile(file, 'utf8')).toBe('old');
  });
});
