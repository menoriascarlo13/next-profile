/* Writes a TypeScript type for every Storyblok block to src/types/storyblok. Run `npm run storyblok:types`. */
import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

import createApi from '../storyblok-setup/api.mjs';
import { getSpaceId } from '../storyblok-setup/draft.mjs';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(DIR, '../..');
const CLI = path.join(DIR, 'node_modules/.bin/storyblok');
// The tests use their own folder and address
const TYPES_DIR = process.env.STORYBLOK_TYPES_DIR || path.join(ROOT, 'src/types/storyblok');
const BASE_URL = process.env.STORYBLOK_MANAGEMENT_API_URL || 'https://api-us.storyblok.com/v1';

const exec = promisify(execFile);
const print = (line) => process.stdout.write(`${line}\n`);

// The CLI works from local files here, so it never needs the token
const getCliEnv = () => {
  const env = { ...process.env, STORYBLOK_TELEMETRY_DISABLED: '1' };
  delete env.STORYBLOK_PERSONAL_ACCESS_TOKEN;

  return env;
};

const run = async () => {
  try {
    process.loadEnvFile(path.join(ROOT, '.env.local'));
  } catch {
    // The token can also be set in the environment
  }
  const token = process.env.STORYBLOK_PERSONAL_ACCESS_TOKEN;
  if (!token) throw new Error('Add STORYBLOK_PERSONAL_ACCESS_TOKEN to .env.local first');

  const spaceId = getSpaceId();
  const { component_groups: groups = [], components } = await createApi({
    baseUrl: BASE_URL,
    spaceId,
    token
  }).getBlocks();
  // Always the same order, so a new run only changes the lines of blocks that changed
  components.sort((a, b) => a.name.localeCompare(b.name));

  const env = getCliEnv();
  if (!existsSync(CLI)) {
    print('Installing the Storyblok CLI...');
    await exec('npm', ['ci', '--ignore-scripts', '--no-audit', '--no-fund'], { cwd: DIR, env });
  }

  const workDir = await mkdtemp(path.join(tmpdir(), 'storyblok-types-'));
  try {
    const source = path.join(workDir, '.storyblok/components', spaceId);
    await mkdir(source, { recursive: true });
    await writeFile(path.join(source, 'components.json'), JSON.stringify(components));
    await writeFile(path.join(source, 'groups.json'), JSON.stringify(groups));

    // The suffix keeps the types apart from the components, which have the plain names
    await exec(CLI, ['types', 'generate', '--space', spaceId, '--strict', '--type-suffix', 'Blok'], {
      cwd: workDir,
      env
    });

    const output = path.join(workDir, '.storyblok/types');
    const blocks = await readFile(path.join(output, spaceId, 'storyblok-components.d.ts'), 'utf8');
    const fields = await readFile(path.join(output, 'storyblok.d.ts'), 'utf8');

    await mkdir(TYPES_DIR, { recursive: true });
    await writeFile(
      path.join(TYPES_DIR, 'components.d.ts'),
      blocks.replace("'../storyblok.d.ts'", "'./storyblok.d.ts'")
    );
    await writeFile(path.join(TYPES_DIR, 'storyblok.d.ts'), fields);
  } finally {
    await rm(workDir, { force: true, recursive: true });
  }

  print(`Wrote the types of ${components.length} blocks to ${path.relative(process.cwd(), TYPES_DIR)}`);
};

run().catch((error) => {
  process.stderr.write(`\n${error.message}\n`);
  process.exitCode = 1;
});
