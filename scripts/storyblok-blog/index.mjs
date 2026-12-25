/* Adds the blog's blocks and its page to Storyblok. Run `npm run storyblok:blog -- --help`. */
import { randomUUID } from 'node:crypto';
import { parseArgs } from 'node:util';

import createApi from '../storyblok-setup/api.mjs';
import { BASE_URL, getSpaceId, getToken, print, printList } from '../storyblok-setup/draft.mjs';
import planBlocks from '../storyblok-setup/plan-blocks.mjs';
import { BLOCKS, BLOG_BODY, BLOG_SLUG, EXISTING_BLOCKS, ROOTS, SECTIONS } from './definitions.mjs';

const HELP = `npm run storyblok:blog               Show what would change
npm run storyblok:blog -- --apply    Add the blocks, and the blog page as a draft

Needs STORYBLOK_PERSONAL_ACCESS_TOKEN in .env.local. STORYBLOK_SPACE_ID picks another space.
It never publishes, and never changes the homepage.`;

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
    sections: SECTIONS
  });
  const stories = await api.findStories(BLOG_SLUG);
  const folder = stories.find((story) => story.is_folder && story.full_slug === BLOG_SLUG);
  // A folder's start page has a slash at the end
  const hasPage = stories.some((story) => !story.is_folder && story.full_slug.replace(/\/$/, '') === BLOG_SLUG);

  printList(
    'New blocks',
    plan.create.map(({ name, schema }) => `${name}: ${Object.keys(schema).join(', ')}`)
  );
  printList(
    'Changed blocks',
    plan.update.map(({ changes, component }) => `${component.name}: ${changes.join(', ')}`)
  );
  if (!hasPage) {
    printList('New stories', [...(folder ? [] : [`The folder "${BLOG_SLUG}"`]), `The page /${BLOG_SLUG}, as a draft`]);
  }
  printList('For you to check', plan.notes);

  if (hasPage && plan.create.length === 0 && plan.update.length === 0) {
    print('\nNothing to change.');
    return;
  }
  if (!values.apply) {
    print('\nThis was a preview, nothing was changed. Add "-- --apply" to make these changes.');
    return;
  }

  for (const component of plan.create) await api.createComponent(component);
  for (const { component } of plan.update) await api.updateComponent(component);

  if (!hasPage) {
    const { id } =
      folder ?? (await api.createStory({ default_root: 'article', is_folder: true, name: 'Blog', slug: BLOG_SLUG }));
    const body = BLOG_BODY.map((blok) => ({ _uid: randomUUID(), ...blok }));
    await api.createStory({
      content: { _uid: randomUUID(), body, component: 'page' },
      is_startpage: true,
      name: 'Blog',
      parent_id: id,
      slug: BLOG_SLUG
    });
  }

  print(`\nDone.${hasPage ? '' : ' The blog page is saved as a draft and is not published.'}`);
};

run().catch((error) => {
  process.stderr.write(`\n${error.message}\n`);
  process.exitCode = 1;
});
