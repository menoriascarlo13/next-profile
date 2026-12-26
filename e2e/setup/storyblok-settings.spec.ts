import { execFile } from 'node:child_process';
import path from 'node:path';

import { expect, test } from '@playwright/test';

import startFakeStoryblok from './fake-storyblok';

const SCRIPT = path.join(__dirname, '../../scripts/storyblok-settings/index.mjs');

const HOME_BODY = [
  { _uid: '1', component: 'hero' },
  { _uid: '2', component: 'services' },
  { _uid: '3', component: 'projects' },
  { _uid: '4', component: 'showcase', icons: [] },
  { _uid: '5', component: 'showcase', icons: [{ filename: 'logo.svg' }] },
  { _uid: '6', component: 'experience', steps: [{ title: 'React' }] },
  { _uid: '7', component: 'services' },
  { _uid: '8', component: 'contact' }
];
const BLOG = [
  { full_slug: 'blog', id: 50, is_folder: true, uuid: 'folder' },
  { full_slug: 'blog/', id: 51, is_startpage: true, parent_id: 50, uuid: 'blog-page' }
];

// Everything the script could reach is set here, so a real token in .env.local is never used
const runScript = (url: string, args: string[] = []) =>
  new Promise<{ code: number; output: string }>((resolve) => {
    const env = {
      ...process.env,
      STORYBLOK_MANAGEMENT_API_URL: url,
      STORYBLOK_PERSONAL_ACCESS_TOKEN: 'test-token',
      STORYBLOK_SPACE_ID: '1015545'
    };
    execFile(process.execPath, [SCRIPT, ...args], { env }, (error, stdout, stderr) => {
      resolve({ code: Number(error?.code ?? 0), output: stdout + stderr });
    });
  });

test.describe('storyblok:settings', () => {
  let storyblok: Awaited<ReturnType<typeof startFakeStoryblok>>;

  const find = (name: string) => storyblok.state.components.find((component) => component.name === name);
  const getSettings = () => storyblok.state.stories.find(({ full_slug: slug }) => slug === 'settings');

  test.beforeEach(async () => {
    storyblok = await startFakeStoryblok();
    storyblok.state.story.content.body = structuredClone(HOME_BODY);
    storyblok.state.stories.push(...structuredClone(BLOG));
  });
  test.afterEach(() => storyblok.close());

  test('a preview changes nothing', async () => {
    const { code, output } = await runScript(storyblok.url);

    expect(code).toBe(0);
    expect(output).toContain('site_settings');
    expect(output).toContain('Services');
    expect(output).toContain('nothing was changed');
    expect(storyblok.state.writes).toEqual([]);
  });

  test("--apply adds the blocks and today's menu as a draft, and a second run changes nothing", async () => {
    const home = structuredClone(storyblok.state.story);
    const { code, output } = await runScript(storyblok.url, ['--apply']);

    expect(output).toContain('not published');
    expect(code).toBe(0);
    expect(find('site_settings')).toMatchObject({ is_nestable: false, is_root: true });
    expect(find('site_settings')?.schema.menu).toMatchObject({
      component_whitelist: ['menu_item'],
      restrict_components: true
    });
    expect(find('menu_item')).toMatchObject({ is_nestable: true, is_root: false });
    expect(find('menu_item')?.schema.label).toMatchObject({ translatable: true });

    const { content } = getSettings();
    expect(content.component).toBe('site_settings');
    expect(content.menu.map(({ label, section }: Record<string, string>) => [label, section])).toEqual([
      ['Services', 'services'],
      ['Work', 'projects'],
      ['Skills', 'showcase'],
      ['Contact', 'contact'],
      ['Blog', undefined]
    ]);
    expect(content.menu[0]).toMatchObject({
      _uid: expect.any(String),
      component: 'menu_item',
      label__i18n__sv: 'Tjänster'
    });
    expect(content.menu[4]).toMatchObject({
      label__i18n__sv: 'Blogg',
      link: { cached_url: 'blog/', id: 'blog-page', linktype: 'story' }
    });
    expect(storyblok.state.story).toEqual(home);

    storyblok.state.writes.length = 0;
    expect((await runScript(storyblok.url, ['--apply'])).output).toContain('Nothing to change.');
    expect(storyblok.state.writes).toEqual([]);
  });

  test('an existing settings story is kept', async () => {
    const settings = { content: { component: 'site_settings', menu: [] }, full_slug: 'settings', id: 60 };
    storyblok.state.stories.push(structuredClone(settings));
    await runScript(storyblok.url, ['--apply']);

    expect(find('site_settings')).toBeTruthy();
    expect(storyblok.state.stories).toEqual([...BLOG, settings]);
  });

  test('a space without a homepage or a blog gets an empty menu', async () => {
    storyblok.state.hasHome = false;
    storyblok.state.stories.length = 0;
    const { code } = await runScript(storyblok.url, ['--apply']);

    expect(code).toBe(0);
    expect(getSettings().content.menu).toEqual([]);
  });
});
