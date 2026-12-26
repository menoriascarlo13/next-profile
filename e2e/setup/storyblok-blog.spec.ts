import { execFile } from 'node:child_process';
import path from 'node:path';

import { expect, test } from '@playwright/test';

import startFakeStoryblok from './fake-storyblok';

const SCRIPT = path.join(__dirname, '../../scripts/storyblok-blog/index.mjs');

const ARTICLE_BLOCKS = ['article_text', 'article_image', 'article_compare', 'article_code'];

type Result = { code: number; output: string };

// Everything the script could reach is set here, so a real token in .env.local is never used
const runBlog = (url: string, args: string[] = [], space = '1015545') =>
  new Promise<Result>((resolve) => {
    const env = {
      ...process.env,
      STORYBLOK_MANAGEMENT_API_URL: url,
      STORYBLOK_PERSONAL_ACCESS_TOKEN: 'test-token',
      STORYBLOK_SPACE_ID: space
    };
    execFile(process.execPath, [SCRIPT, ...args], { env }, (error, stdout, stderr) => {
      resolve({ code: Number(error?.code ?? 0), output: stdout + stderr });
    });
  });

test.describe('storyblok:blog', () => {
  let storyblok: Awaited<ReturnType<typeof startFakeStoryblok>>;

  const start = async (body?: object, blocks = ['headline']) => {
    storyblok = await startFakeStoryblok(body, blocks);
  };
  const find = (name: string) => storyblok.state.components.find((component) => component.name === name);

  test.afterEach(() => storyblok.close());

  test('a preview changes nothing', async () => {
    await start();
    const { code, output } = await runBlog(storyblok.url);

    expect(code).toBe(0);
    expect(output).toContain('article_list');
    expect(output).toContain('nothing was changed');
    expect(storyblok.state.writes).toEqual([]);
  });

  test('--apply adds the blocks and the blog page, and a second run changes nothing', async () => {
    await start();
    const home = structuredClone(storyblok.state.story);
    const { code, output } = await runBlog(storyblok.url, ['--apply']);

    expect(output).toContain('is not published');
    expect(code).toBe(0);

    expect(find('article')).toMatchObject({ is_nestable: false, is_root: true });
    expect(Object.keys(find('article')?.schema ?? {})).toEqual([
      'title',
      'summary',
      'kind',
      'date',
      'cover',
      'client',
      'role',
      'link',
      'link_label',
      'body'
    ]);
    expect(find('article')?.schema.body).toMatchObject({
      component_whitelist: ARTICLE_BLOCKS,
      restrict_components: true
    });
    [...ARTICLE_BLOCKS, 'article_list'].forEach((name) => {
      expect(find(name)).toMatchObject({ is_nestable: true, is_root: false });
    });
    // What was there stays
    expect(Object.keys(find('page')?.schema ?? {})).toEqual(['body', 'seo_description']);

    const [folder, page] = storyblok.state.stories;
    expect(storyblok.state.stories).toHaveLength(2);
    expect(folder).toMatchObject({ default_root: 'article', full_slug: 'blog', is_folder: true });
    expect(page).toMatchObject({
      content: {
        body: [
          { _uid: expect.any(String), component: 'headline', title: 'Blog' },
          { _uid: expect.any(String), component: 'article_list' }
        ],
        component: 'page'
      },
      is_startpage: true,
      parent_id: folder.id
    });
    expect(storyblok.state.story).toEqual(home);

    storyblok.state.writes.length = 0;
    const second = await runBlog(storyblok.url, ['--apply']);
    expect(second.output).toContain('Nothing to change.');
    expect(storyblok.state.writes).toEqual([]);
  });

  test('an existing blog page is kept', async () => {
    await start();
    const stories = [
      { full_slug: 'blog', id: 50, is_folder: true },
      { full_slug: 'blog/', id: 51, is_startpage: true, parent_id: 50 }
    ];
    storyblok.state.stories.push(...stories);
    await runBlog(storyblok.url, ['--apply']);

    expect(storyblok.state.stories).toEqual(stories);
  });

  test('a folder without a start page gets one', async () => {
    await start();
    storyblok.state.stories.push({ full_slug: 'blog', id: 50, is_folder: true });
    await runBlog(storyblok.url, ['--apply']);

    expect(storyblok.state.stories).toHaveLength(2);
    expect(storyblok.state.stories[1]).toMatchObject({ is_startpage: true, parent_id: 50 });
  });

  test('a space without the headline block stops it before it writes anything', async () => {
    await start({}, []);
    const { code, output } = await runBlog(storyblok.url, ['--apply']);

    expect(code).toBe(1);
    expect(output).toContain('headline');
    expect(storyblok.state.writes).toEqual([]);
  });

  test('only the list goes in the folder of blocks that a page allows', async () => {
    await start({ component_group_whitelist: ['sections'], restrict_components: true, restrict_type: 'groups' });
    await runBlog(storyblok.url, ['--apply']);

    expect(find('article_list')?.component_group_uuid).toBe('sections');
    [...ARTICLE_BLOCKS, 'article'].forEach((name) => expect(find(name)?.component_group_uuid).toBeUndefined());
  });

  test('a page with a list of allowed blocks gets the new block and the new field', async () => {
    await start({ component_whitelist: ['hero'], restrict_components: true });
    await runBlog(storyblok.url, ['--apply']);

    expect(find('page')?.schema.body.component_whitelist).toEqual(['hero', 'article_list']);
    expect(find('page')?.schema.seo_description).toMatchObject({ type: 'textarea' });
  });

  test('STORYBLOK_SPACE_ID picks the space', async () => {
    await start();
    await runBlog(storyblok.url, ['--apply'], '42');

    expect(Array.from(storyblok.state.spaces)).toEqual(['42']);
  });
});
