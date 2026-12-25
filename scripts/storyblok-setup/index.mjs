/* Adds the Launch 2 blocks, fields, images and text, the Launch 3 animations and the Launch 5 drawings to Storyblok. Run `npm run storyblok:setup -- --help`. */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { parseArgs } from 'node:util';

import createApi from './api.mjs';
import { HOME_SLUG } from './definitions.mjs';
import {
  BASE_URL,
  getSpaceId,
  getToken,
  isOwnDraft,
  print,
  printList,
  ROOT,
  saveBackup,
  saveOwnDraft,
  UNPUBLISHED
} from './draft.mjs';
import planBlocks from './plan-blocks.mjs';
import planContent from './plan-content.mjs';

const IMAGES_DIR = path.join(ROOT, 'public/illustrations');
const TYPES = { '.png': 'image/png', '.svg': 'image/svg+xml' };

const HELP = `npm run storyblok:setup                            Show what would change
npm run storyblok:setup -- --apply                 Make the changes and save the homepage as a draft
npm run storyblok:setup -- --apply --remove-old    Also take the replaced Launch 1 blocks off the homepage

Needs STORYBLOK_PERSONAL_ACCESS_TOKEN in .env.local. It never publishes.`;

// The Management API can give the address of the storage behind the image server
const toAsset = ({ filename, id }) => ({
  filename: filename.replace(/^(https?:)?\/\/s3\.amazonaws\.com\//, 'https://').replace(/^\/\//, 'https://'),
  id
});

const getImageSize = (data, name) => {
  if (name.endsWith('.png')) return `${data.readUInt32BE(16)}x${data.readUInt32BE(20)}`;
  const [, width, height] = data.toString('utf8').match(/<svg[^>]* width="(\d+)" height="(\d+)"/);

  return `${width}x${height}`;
};

// By size too, because some of the old drawings have the same name as the new one
const findAsset = async (api, name) => {
  const size = getImageSize(await readFile(path.join(IMAGES_DIR, name)), name);
  const asset = (await api.findAssets(name)).find(
    ({ deleted_at: deletedAt, filename }) =>
      !deletedAt && filename.includes(`/${size}/`) && filename.endsWith(`/${name}`)
  );

  return asset && toAsset(asset);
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

  const token = getToken();
  const api = createApi({ baseUrl: BASE_URL, spaceId: getSpaceId(), token });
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
    if (values.apply) throw new Error(UNPUBLISHED);
    print(`\n${UNPUBLISHED}`);
  }
  if (!values.apply) {
    print('\nThis was a preview, nothing was changed. Add "-- --apply" to make these changes.');
    return;
  }

  if (hasContentChanges) await saveBackup(story);

  for (const component of blocks.create) await api.createComponent(component);
  for (const { component } of blocks.update) await api.updateComponent(component);
  for (const name of uploads) assets[name] = await upload(api, name);

  if (hasContentChanges) {
    const { content } = planContent(story.content, { assets, removeOld });
    await saveOwnDraft(api, story, content);
  }

  print('\nDone. The homepage is saved as a draft and is not published.');
};

run().catch((error) => {
  process.stderr.write(`\n${error.message}\n`);
  process.exitCode = 1;
});
