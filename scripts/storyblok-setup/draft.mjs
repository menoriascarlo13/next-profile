// The backup and the draft of the homepage, for the setup and the translate script.
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { HOME_SLUG } from './definitions.mjs';

export const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..');
// The tests use their own folder and address
export const BACKUP_DIR = process.env.STORYBLOK_BACKUP_DIR || path.join(ROOT, 'storyblok-backups');
export const BASE_URL = process.env.STORYBLOK_MANAGEMENT_API_URL || 'https://api-us.storyblok.com/v1';
const LAST_DRAFT = path.join(BACKUP_DIR, 'last-draft.txt');

export const UNPUBLISHED =
  'The homepage has unpublished changes. Publish or discard them in Storyblok, then run this again.';

export const print = (line = '') => process.stdout.write(`${line}\n`);

export const printList = (title, lines) => {
  if (lines.length === 0) return;
  print(`\n${title}`);
  lines.forEach((line) => print(`  - ${line}`));
};

export const getToken = () => {
  try {
    process.loadEnvFile(path.join(ROOT, '.env.local'));
  } catch {
    // The token can also be set in the environment
  }
  const token = process.env.STORYBLOK_PERSONAL_ACCESS_TOKEN;
  if (!token) throw new Error('Add STORYBLOK_PERSONAL_ACCESS_TOKEN to .env.local first');

  return token;
};

/** The space to work in. Call it after `getToken`, which loads .env.local. */
export const getSpaceId = () => process.env.STORYBLOK_SPACE_ID || '1015545';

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
export const isOwnDraft = async (content) => {
  try {
    return (await readFile(LAST_DRAFT, 'utf8')).trim() === getHash(content);
  } catch {
    return false;
  }
};

export const saveBackup = async (story) => {
  await mkdir(BACKUP_DIR, { recursive: true });
  const file = path.join(BACKUP_DIR, `home-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
  await writeFile(file, `${JSON.stringify(story, null, 2)}\n`);
  print(`\nSaved the current homepage to ${path.relative(process.cwd(), file)}`);
};

export const saveOwnDraft = async (api, story, content) => {
  await api.saveDraft(story.id, { content, name: story.name, slug: story.slug });
  // Read back, since Storyblok can complete the content while saving it
  await writeFile(LAST_DRAFT, `${getHash((await api.getStory(HOME_SLUG)).content)}\n`);
};
