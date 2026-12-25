import { execFile } from 'node:child_process';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

import { expect, test } from '@playwright/test';

import startFakeStoryblok from './fake-storyblok';
import launch1 from './launch-1-home.json';

const SCRIPT = path.join(__dirname, '../../scripts/storyblok-setup/index.mjs');

type Result = { code: number; output: string };

// Everything the script could reach is set here, so a real token in .env.local is never used
const runSetup = (url: string, backupDir: string, args: string[] = [], token = 'test-token') =>
  new Promise<Result>((resolve) => {
    const env = {
      ...process.env,
      STORYBLOK_BACKUP_DIR: backupDir,
      STORYBLOK_MANAGEMENT_API_URL: url,
      STORYBLOK_PERSONAL_ACCESS_TOKEN: token
    };
    execFile(process.execPath, [SCRIPT, ...args], { env }, (error, stdout, stderr) => {
      resolve({ code: Number(error?.code ?? 0), output: stdout + stderr });
    });
  });

const getOrder = (body: any[]) => body.map(({ component }) => component);
const find = (body: any[], component: string) => body.find((blok) => blok.component === component);

// The script has no screen size, so playwright.config.ts runs this file only once
test.describe('storyblok:setup', () => {
  let storyblok: Awaited<ReturnType<typeof startFakeStoryblok>>;

  test.beforeEach(async () => {
    storyblok = await startFakeStoryblok();
  });
  test.afterEach(() => storyblok.close());

  test('a preview changes nothing', async () => {
    const { code, output } = await runSetup(storyblok.url, test.info().outputPath('backup'));

    expect(code).toBe(0);
    expect(output).toContain('Add the section "services"');
    expect(output).toContain('nothing was changed');
    expect(storyblok.state.writes).toEqual([]);
  });

  test('--apply saves a draft and a backup, and a second run changes nothing', async () => {
    const backup = test.info().outputPath('backup');
    const first = await runSetup(storyblok.url, backup, ['--apply']);
    expect(first.output).toContain('is not published');
    expect(first.code).toBe(0);

    const { body } = storyblok.state.story.content;
    expect(getOrder(body).filter((name) => !['spacer'].includes(name))).toEqual([
      'hero',
      'services',
      'projects',
      'showcase',
      'experience',
      // The old career text, which stays until it is removed
      'showcase',
      'assistant',
      'experience',
      'certificates',
      'experience',
      'contact'
    ]);
    expect(find(body, 'hero').title).toBe("I'm Carlo, a frontend engineer");
    expect(find(body, 'showcase').icons.every(({ alt }: any) => alt)).toBe(true);
    expect(find(body, 'certificates').certificate.every((card: any) => card.short_title)).toBe(true);
    expect(find(body, 'services').items[0].image).toEqual({
      alt: 'A store page with one section being moved into place',
      fieldtype: 'asset',
      filename: expect.stringMatching(/^https:\/\/a-us\.storyblok\.com\/.*service-shopify-themes\.svg$/),
      id: expect.any(Number)
    });
    expect(storyblok.state.assets).toHaveLength(13);

    // Existing fields stay
    const hero = storyblok.state.components.find(({ name }) => name === 'hero');
    expect(Object.keys(hero?.schema ?? {})).toEqual(['existing', 'intro', 'links']);

    const [file] = (await readdir(backup)).filter((name) => name.endsWith('.json'));
    expect(JSON.parse(await readFile(path.join(backup, file), 'utf8')).content).toEqual(launch1.content);

    storyblok.state.writes.length = 0;
    const second = await runSetup(storyblok.url, backup, ['--apply']);
    expect(second.output).toContain('Nothing to change.');
    expect(storyblok.state.writes).toEqual([]);
  });

  test('--remove-old can follow, and leaves the sections of the design', async () => {
    const backup = test.info().outputPath('backup');
    await runSetup(storyblok.url, backup, ['--apply']);
    const { code } = await runSetup(storyblok.url, backup, ['--apply', '--remove-old']);

    expect(code).toBe(0);
    expect(getOrder(storyblok.state.story.content.body)).toEqual([
      'hero',
      'services',
      'projects',
      'showcase',
      'experience',
      'assistant',
      'certificates',
      'contact'
    ]);
  });

  test('text edited in Storyblok is kept', async () => {
    const { content } = storyblok.state.story;
    find(content.body, 'hero').title = 'My own title';
    find(content.body, 'hero').intro = 'My own intro';
    await runSetup(storyblok.url, test.info().outputPath('backup'), ['--apply']);

    const hero = find(storyblok.state.story.content.body, 'hero');
    expect(hero.title).toBe('My own title');
    expect(hero.intro).toBe('My own intro');
    expect(hero.links).toHaveLength(2);
  });

  test('items from Launch 2 get their animation, except where the image was replaced', async () => {
    const backup = test.info().outputPath('backup');
    await runSetup(storyblok.url, backup, ['--apply']);

    // As Launch 2 left it: no field, no values, and one drawing replaced by hand
    const { components, story } = storyblok.state;
    const services = find(story.content.body, 'services').items;
    const projects = find(story.content.body, 'projects').items;
    [...services, ...projects].forEach((item: any) => Reflect.deleteProperty(item, 'animation'));
    components
      .filter(({ name }) => ['project', 'service'].includes(name))
      .forEach(({ schema }) => Reflect.deleteProperty(schema, 'animation'));
    services[1].image.filename = 'https://a-us.storyblok.com/f/1015545/x/1/my-own.svg';
    services[2].animation = 'redirects';
    story.unpublished_changes = false;

    const preview = await runSetup(storyblok.url, backup);
    expect(preview.output).toContain('service: add animation');
    expect(preview.output).toContain('project "Quick add": animation "quick-add"');

    await runSetup(storyblok.url, backup, ['--apply']);
    const { body } = storyblok.state.story.content;
    expect(find(body, 'services').items.map((item: any) => item.animation)).toEqual([
      'shopify-themes',
      undefined,
      'redirects',
      'integrations'
    ]);
    expect(find(body, 'projects').items.map((item: any) => item.animation)).toEqual([
      'redirects',
      'claude-shopify',
      'jira',
      'quick-add',
      'date-picker',
      'website'
    ]);
    const service = storyblok.state.components.find(({ name }) => name === 'service');
    expect(service?.schema.animation.type).toBe('option');
    expect(service?.schema.animation.options).toHaveLength(10);
  });

  test('old drawings are replaced, and nothing else', async () => {
    const backup = test.info().outputPath('backup');
    await runSetup(storyblok.url, backup, ['--apply']);

    // As Launch 2 left it: smaller drawings, three with another name, and one image replaced by hand
    const { assets, story } = storyblok.state;
    const oldNames: Record<string, string> = {
      'project-booking-calendar.svg': 'project-date-picker.svg',
      'project-jira-automation.svg': 'project-jira.svg',
      'project-this-website.svg': 'project-website.svg'
    };
    const makeOld = (filename: string) => {
      const name = filename.split('/').pop() ?? '';
      return filename.replace('/720x480/', '/360x240/').replace(name, oldNames[name] ?? name);
    };
    assets.forEach((asset) => Object.assign(asset, { filename: makeOld(asset.filename) }));
    const services = find(story.content.body, 'services').items;
    const projects = find(story.content.body, 'projects').items;
    [...services, ...projects].forEach(({ image }: any) => Object.assign(image, { filename: makeOld(image.filename) }));
    services[1].image = { alt: 'My own', filename: 'https://a-us.storyblok.com/f/1015545/360x240/1/my-own.svg', id: 1 };
    services[2].image.alt = 'Content blocks on the left filling a web page on the right';
    services[3].image.alt = 'My own text';
    story.unpublished_changes = false;

    const { output } = await runSetup(storyblok.url, backup, ['--apply']);
    expect(output).toContain('project "Booking date picker": new drawing project-booking-calendar.svg');
    expect(output).toContain('service "AI and automation" has an image of its own');
    expect(output).toMatch(/They stay in Storyblok: .*project-jira\.svg/);

    const { body } = storyblok.state.story.content;
    const images = [...find(body, 'services').items, ...find(body, 'projects').items].map(({ image }: any) => image);
    expect(images[1].filename).toContain('my-own.svg');
    expect(images[2].alt).toBe('Code becoming a web page on a laptop and a phone');
    expect(images[3].alt).toBe('My own text');
    images
      .filter((_, index) => index !== 1)
      .forEach(({ filename, id }) => {
        expect(filename).toMatch(/^https:\/\/a-us\.storyblok\.com\/f\/1015545\/720x480\//);
        expect(id).toEqual(expect.any(Number));
      });
    // 13 from before, which are all still there, and nine new drawings
    expect(storyblok.state.assets).toHaveLength(22);

    const second = await runSetup(storyblok.url, backup, ['--apply']);
    expect(second.output).toContain('Nothing to change.');
  });

  test('unpublished changes stop it before it writes anything', async () => {
    storyblok.state.story.unpublished_changes = true;
    const { code, output } = await runSetup(storyblok.url, test.info().outputPath('backup'), ['--apply']);

    expect(code).toBe(1);
    expect(output).toContain('The homepage has unpublished changes');
    expect(storyblok.state.writes).toEqual([]);
  });

  test('edits made after its own draft stop it too', async () => {
    const backup = test.info().outputPath('backup');
    await runSetup(storyblok.url, backup, ['--apply']);
    find(storyblok.state.story.content.body, 'hero').intro = '';
    storyblok.state.writes.length = 0;
    const { code } = await runSetup(storyblok.url, backup, ['--apply']);

    expect(code).toBe(1);
    expect(storyblok.state.writes).toEqual([]);
  });

  test('a restricted page allows the new sections', async () => {
    storyblok.close();
    storyblok = await startFakeStoryblok({ component_whitelist: ['hero'], restrict_components: true });
    await runSetup(storyblok.url, test.info().outputPath('backup'), ['--apply']);

    const page = storyblok.state.components.find(({ name }) => name === 'page');
    expect(page?.schema.body.component_whitelist).toEqual(['hero', 'services', 'projects', 'assistant']);
  });

  test('a wrong token gives a clear message without the token', async () => {
    const { code, output } = await runSetup(storyblok.url, test.info().outputPath('backup'), [], 'wrong-token');

    expect(code).toBe(1);
    expect(output).toContain('Check STORYBLOK_PERSONAL_ACCESS_TOKEN');
    expect(output).not.toContain('wrong-token');
  });
});
