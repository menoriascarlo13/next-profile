/* Puts the Swedish texts in Storyblok and checks the Tagalog ones. Run `npm run storyblok:translate -- --help`. */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { parseArgs } from 'node:util';

import en from '../../src/configs/texts/en.ts';
import sv from '../../src/configs/texts/sv.ts';
import tl from '../../src/configs/texts/tl.ts';
import createApi from '../storyblok-setup/api.mjs';
import { SETTINGS_SLUG } from '../storyblok-settings/definitions.mjs';
import { HOME_SLUG } from '../storyblok-setup/definitions.mjs';
import {
  BACKUP_DIR,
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
} from '../storyblok-setup/draft.mjs';
import { getStoryTexts, planFields, planTranslations } from './plan.mjs';
import getReview from './review.mjs';

const HELP = `npm run storyblok:translate                 Show what would change, and which texts are missing
npm run storyblok:translate -- --apply      Mark the fields as translatable and save the Swedish texts as a draft
npm run storyblok:translate -- --review     Write a page per language for a fluent reader to check

The texts are in src/translations. Only --review works without STORYBLOK_PERSONAL_ACCESS_TOKEN in .env.local.
It never publishes, and never replaces a translation that is already in Storyblok. The labels of the menu, in the site
settings, are only checked: add their Swedish in Storyblok.`;

const readJson = async (name) => JSON.parse(await readFile(path.join(ROOT, 'src/translations', name), 'utf8'));

const writeReviews = async (pages) => {
  await mkdir(BACKUP_DIR, { recursive: true });
  const reviews = [
    { code: 'sv', name: 'Swedish', page: pages.sv, texts: sv },
    { code: 'tl', name: 'Tagalog', page: pages.tl, texts: tl }
  ];
  for (const { code, ...review } of reviews) {
    const file = path.join(BACKUP_DIR, `review-${code}.md`);
    await writeFile(file, getReview({ english: en, ...review }));
    print(`Wrote ${path.relative(process.cwd(), file)}`);
  }
};

const run = async () => {
  const { values } = parseArgs({
    options: { apply: { type: 'boolean' }, help: { type: 'boolean' }, review: { type: 'boolean' } }
  });
  if (values.help) {
    print(HELP);
    return;
  }

  const [fields, swedish, tagalog] = await Promise.all(['fields.json', 'sv.json', 'tl.json'].map(readJson));
  if (values.review) {
    await writeReviews({ sv: swedish, tl: tagalog });
    return;
  }

  const token = getToken();
  const api = createApi({ baseUrl: BASE_URL, spaceId: getSpaceId(), token });
  const story = await api.getStory(HOME_SLUG);
  const blocks = planFields(await api.getComponents(), fields);
  const { changes, content, kept, missing, unused } = planTranslations(story.content, fields, {
    sv: swedish,
    tl: tagalog
  });
  const hasSettings = (await api.findStories(SETTINGS_SLUG)).some(({ full_slug: slug }) => slug === SETTINGS_SLUG);
  const settings = getStoryTexts(hasSettings && (await api.getStory(SETTINGS_SLUG)).content, fields, tagalog);
  const getAll = (...lists) => [...new Set(lists.flat())];

  printList(
    'Fields to mark as translatable',
    blocks.map((block) => `${block.component.name}: ${block.changes.join(', ')}`)
  );
  printList('Homepage', changes);
  printList('Kept in Storyblok, but different from sv.json. Check that they still fit the English', kept);
  printList('No Swedish for', getAll(missing.sv, settings.missing.sv));
  printList('No Tagalog for', getAll(missing.tl, settings.missing.tl));
  printList('Swedish not used', unused.sv);
  printList(
    'Tagalog not used',
    unused.tl.filter((text) => !settings.texts.has(text))
  );

  if (changes.length === 0 && blocks.length === 0) {
    print('\nNothing to change.');
    return;
  }

  // Checked before anything is written, so it never stops halfway
  if (changes.length > 0 && story.unpublished_changes && !(await isOwnDraft(story.content))) {
    if (values.apply) throw new Error(UNPUBLISHED);
    print(`\n${UNPUBLISHED}`);
  }
  if (!values.apply) {
    print('\nThis was a preview, nothing was changed. Add "-- --apply" to make these changes.');
    return;
  }

  if (changes.length > 0) await saveBackup(story);
  for (const { component } of blocks) await api.updateComponent(component);
  if (changes.length > 0) await saveOwnDraft(api, story, content);

  print('\nDone. The homepage is saved as a draft and is not published.');
};

run().catch((error) => {
  process.stderr.write(`\n${error.message}\n`);
  process.exitCode = 1;
});
