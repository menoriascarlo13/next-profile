/* Adds the site settings to Storyblok, with today's menu. Run `npm run storyblok:settings -- --help`. */
import { randomUUID } from 'node:crypto';
import { parseArgs } from 'node:util';

import createApi from '../storyblok-setup/api.mjs';
import { HOME_SLUG } from '../storyblok-setup/definitions.mjs';
import { BASE_URL, getSpaceId, getToken, print, printList } from '../storyblok-setup/draft.mjs';
import planBlocks from '../storyblok-setup/plan-blocks.mjs';
import { BLOCKS, EXISTING_BLOCKS, getMenu, ROOTS, SETTINGS_SLUG } from './definitions.mjs';

const HELP = `npm run storyblok:settings               Show what would change
npm run storyblok:settings -- --apply    Add the blocks, and the site settings as a draft

Needs STORYBLOK_PERSONAL_ACCESS_TOKEN in .env.local. STORYBLOK_SPACE_ID picks another space.
It never publishes, and never changes site settings that are already there.`;

const run = async () => {
  const { values } = parseArgs({ options: { apply: { type: 'boolean' }, help: { type: 'boolean' } } });
  if (values.help) {
    print(HELP);
    return;
  }

  const token = getToken();
  const api = createApi({ baseUrl: BASE_URL, spaceId: getSpaceId(), token });
  const plan = planBlocks(await api.getComponents(), {
    blocks: BLOCKS,
    existing: EXISTING_BLOCKS,
    roots: ROOTS,
    sections: []
  });
  const findStory = async (slug) =>
    (await api.findStories(slug)).find((story) => !story.is_folder && story.full_slug.replace(/\/$/, '') === slug);
  const hasSettings = Boolean(await findStory(SETTINGS_SLUG));
  const home = (await findStory(HOME_SLUG)) && (await api.getStory(HOME_SLUG));
  const menu = getMenu({ blogPage: await findStory('blog'), body: home?.content.body });

  printList(
    'New blocks',
    plan.create.map(({ name, schema }) => `${name}: ${Object.keys(schema).join(', ')}`)
  );
  printList(
    'Changed blocks',
    plan.update.map(({ changes, component }) => `${component.name}: ${changes.join(', ')}`)
  );
  if (!hasSettings) {
    printList('New stories', [`Site settings (${SETTINGS_SLUG}), as a draft`]);
    printList(
      'Its menu',
      menu.map(({ label, label__i18n__sv: swedish, link, section }) =>
        [`${label} (Swedish: ${swedish})`, section ? `the section "${section}"` : `/${link.cached_url}`].join(' -> ')
      )
    );
  }

  if (hasSettings && plan.create.length === 0 && plan.update.length === 0) {
    print('\nNothing to change.');
    return;
  }
  if (!values.apply) {
    print('\nThis was a preview, nothing was changed. Add "-- --apply" to make these changes.');
    return;
  }

  for (const component of plan.create) await api.createComponent(component);
  for (const { component } of plan.update) await api.updateComponent(component);
  if (!hasSettings) {
    await api.createStory({
      content: { _uid: randomUUID(), component: 'site_settings', menu },
      name: 'Site settings',
      slug: SETTINGS_SLUG
    });
  }

  print(`\nDone.${hasSettings ? '' : ' The site settings are saved as a draft and are not published.'}`);
};

run().catch((error) => {
  process.stderr.write(`\n${error.message}\n`);
  process.exitCode = 1;
});
