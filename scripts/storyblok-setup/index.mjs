/* Adds the Launch 2 blocks, fields, images and text, and the Launch 3 animations to Storyblok. Run `npm run storyblok:setup -- --help`. */
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

import createApi from './api.mjs';
import { HOME_SLUG, SPACE_ID } from './definitions.mjs';
import planBlocks from './plan-blocks.mjs';
import planContent from './plan-content.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..');
const IMAGES_DIR = path.join(ROOT, 'public/illustrations');
// The tests use their own folder and address
const BACKUP_DIR = process.env.STORYBLOK_BACKUP_DIR || path.join(ROOT, 'storyblok-backups');
const BASE_URL = process.env.STORYBLOK_MANAGEMENT_API_URL || 'https://api-us.storyblok.com/v1';
const LAST_DRAFT = path.join(BACKUP_DIR, 'last-draft.txt');
const TYPES = { '.png': 'image/png', '.svg': 'image/svg+xml' };

const HELP = `npm run storyblok:setup                            Show what would change
npm run storyblok:setup -- --apply                 Make the changes and save the homepage as a draft
npm run storyblok:setup -- --apply --remove-old    Also take the replaced Launch 1 blocks off the homepage

Needs STORYBLOK_PERSONAL_ACCESS_TOKEN in .env.local. It never publishes.`;

const print = (line = '') => process.stdout.write(`${line}\n`);
const printList = (title, lines) => {
  if (lines.length === 0) return;
  print(`\n${title}`);
  lines.forEach((line) => print(`  - ${line}`));
};

// Storyblok can return the keys of an object in another order than they were saved in
const sortKeys = (value) => {
  if (Array.isArray(value)) return value.map(sortKeys);
  if (typeof value !== 'object' || value === null) return value;

  return Object.fromEntries(
    Object.keys(value)
      .sort()
      .map((key) => [key, sortKeys(value[key])])
  );
};
const getHash = (content) =>
  createHash('sha256')
    .update(JSON.stringify(sortKeys(content)))
    .digest('hex');

// True when the draft is the one this script saved, without any edits since then
const isOwnDraft = async (content) => {
  try {
    return (await readFile(LAST_DRAFT, 'utf8')).trim() === getHash(content);
  } catch {
    return false;
  }
};

// The Management API can give the address of the storage behind the image server
const toAsset = ({ filename, id }) => ({
  filename: filename.replace(/^(https?:)?\/\/s3\.amazonaws\.com\//, 'https://').replace(/^\/\//, 'https://'),
  id
});

const findAsset = async (api, name) => {
  const asset = (await api.findAssets(name)).find(
    ({ deleted_at: deletedAt, filename }) => !deletedAt && filename.endsWith(`/${name}`)
  );

  return asset && toAsset(asset);
};

const getImageSize = (data, name) => {
  if (name.endsWith('.png')) return `${data.readUInt32BE(16)}x${data.readUInt32BE(20)}`;
  const [, width, height] = data.toString('utf8').match(/<svg[^>]* width="(\d+)" height="(\d+)"/);

  return `${width}x${height}`;
};

const upload = async (api, name) => {
  const data = await readFile(path.join(IMAGES_DIR, name));
  await api.upload({ data, name, size: getImageSize(data, name), type: TYPES[path.extname(name)] });

  // A new file can take a moment to show up
  for (let tries = 1; tries <= 5; tries += 1) {
    const asset = await findAsset(api, name);
    if (asset) return asset;
    await wait(1000);
  }
  throw new Error(`${name} was uploaded, but Storyblok doesn't list it yet. Run this again.`);
};

const run = async () => {
  const { values } = parseArgs({
    options: { apply: { type: 'boolean' }, help: { type: 'boolean' }, 'remove-old': { type: 'boolean' } }
  });
  if (values.help) {
    print(HELP);
    return;
  }

  try {
    process.loadEnvFile(path.join(ROOT, '.env.local'));
  } catch {
    // The token can also be set in the environment
  }
  const token = process.env.STORYBLOK_PERSONAL_ACCESS_TOKEN;
  if (!token) throw new Error('Add STORYBLOK_PERSONAL_ACCESS_TOKEN to .env.local first');

  const api = createApi({ baseUrl: BASE_URL, spaceId: SPACE_ID, token });
  const story = await api.getStory(HOME_SLUG);
  const blocks = planBlocks(await api.getComponents());
  const removeOld = values['remove-old'];
  const preview = planContent(story.content, { removeOld });

  const assets = {};
  for (const name of preview.images) {
    const asset = await findAsset(api, name);
    if (asset) assets[name] = asset;
  }
  const uploads = preview.images.filter((name) => !assets[name]);

  printList(
    'New blocks',
    blocks.create.map(({ name, schema }) => `${name}: ${Object.keys(schema).join(', ')}`)
  );
  printList(
    'Changed blocks',
    blocks.update.map(({ changes, component }) => `${component.name}: ${changes.join(', ')}`)
  );
  printList('Images to upload', uploads);
  printList('Homepage', preview.changes);
  printList('For you to check', [...blocks.notes, ...preview.notes]);

  const hasContentChanges = preview.changes.length > 0;
  if (!hasContentChanges && blocks.create.length === 0 && blocks.update.length === 0) {
    print('\nNothing to change.');
    return;
  }

  // Checked before anything is written, so it never stops halfway
  if (hasContentChanges && story.unpublished_changes && !(await isOwnDraft(story.content))) {
    const message = 'The homepage has unpublished changes. Publish or discard them in Storyblok, then run this again.';
    if (values.apply) throw new Error(message);
    print(`\n${message}`);
  }
  if (!values.apply) {
    print('\nThis was a preview, nothing was changed. Add "-- --apply" to make these changes.');
    return;
  }

  if (hasContentChanges) {
    await mkdir(BACKUP_DIR, { recursive: true });
    const file = path.join(BACKUP_DIR, `home-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
    await writeFile(file, `${JSON.stringify(story, null, 2)}\n`);
    print(`\nSaved the current homepage to ${path.relative(process.cwd(), file)}`);
  }

  for (const component of blocks.create) await api.createComponent(component);
  for (const { component } of blocks.update) await api.updateComponent(component);
  for (const name of uploads) assets[name] = await upload(api, name);

  if (hasContentChanges) {
    const { content } = planContent(story.content, { assets, removeOld });
    await api.saveDraft(story.id, { content, name: story.name, slug: story.slug });
    // Read back, since Storyblok can complete the content while saving it
    await writeFile(LAST_DRAFT, `${getHash((await api.getStory(HOME_SLUG)).content)}\n`);
  }

  print('\nDone. The homepage is saved as a draft and is not published.');
};

run().catch((error) => {
  process.stderr.write(`\n${error.message}\n`);
  process.exitCode = 1;
});
