import { execFile } from 'node:child_process';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

import { expect, test } from '@playwright/test';

import FIELDS from '../../src/translations/fields.json';
import startFakeStoryblok from './fake-storyblok';

const SCRIPT = path.join(__dirname, '../../scripts/storyblok-translate/index.mjs');

const runScript = (url: string, backupDir: string, args: string[] = [], token = 'test-token') =>
  new Promise<{ code: number; output: string }>((resolve) => {
    // Everything the script could reach is set here, so a real token in .env.local is never used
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

const HERO = {
  _uid: 'h',
  component: 'hero',
  intro: 'Text without a translation',
  links: [{ _uid: 'l', component: 'button', label: 'Email me', url: { cached_url: 'mailto:hello@example.com' } }],
  name: 'Carlo Menorias',
  profile_image: { alt: 'Skills', filename: 'photo.png' },
  title: 'Skills'
};
const CERTIFICATES = {
  _uid: 'c',
  certificate: [{ _uid: 'c1', component: 'card', title: 'React' }],
  component: 'certificates',
  title: '15 certificates',
  title__i18n__sv: 'Mina certifikat'
};

test.describe('storyblok:translate', () => {
  let storyblok: Awaited<ReturnType<typeof startFakeStoryblok>>;

  test.beforeEach(async () => {
    storyblok = await startFakeStoryblok();
    const blocks: [string, string[]][] = [...Object.entries(FIELDS), ['card', ['title']], ['page', ['body']]];
    storyblok.state.components = blocks.map(([name, fields], index) => ({
      id: index + 1,
      name,
      schema: Object.fromEntries([...fields, 'name'].map((field, pos) => [field, { pos, type: 'text' }]))
    }));
    storyblok.state.story = {
      ...storyblok.state.story,
      content: structuredClone({ _uid: 'p', body: [HERO, CERTIFICATES], component: 'page' }),
      unpublished_changes: false
    };
  });
  test.afterEach(() => storyblok.close());

  test('a preview changes nothing, and lists what is missing or not used', async () => {
    const { code, output } = await runScript(storyblok.url, test.info().outputPath('backup'));

    expect(code).toBe(0);
    expect(output).toContain('hero.title: "Skills" -> "Kompetens"');
    expect(output).toMatch(/No Swedish for[^]*Text without a translation/);
    expect(output).toMatch(/No Tagalog for[^]*Text without a translation/);
    expect(output).toMatch(/Kept in Storyblok[^]*certificates.title: "Mina certifikat", not "15 certifikat"/);
    expect(output).toMatch(/Swedish not used[^]*What I do/);
    expect(output).toContain('nothing was changed');
    expect(storyblok.state.writes).toEqual([]);
  });

  test('the labels of the menu are in the lists, and never changed', async () => {
    const getList = (output: string, title: string) =>
      output.match(new RegExp(`${title}\\n((?:  - .*\\n)*)`))?.[1] ?? '';
    const before = await runScript(storyblok.url, test.info().outputPath('backup'));
    expect(getList(before.output, 'Tagalog not used')).toContain('- Certificates');

    const content = {
      component: 'site_settings',
      menu: [
        { _uid: '1', component: 'menu_item', label: 'Certificates', label__i18n__sv: 'Certifikat' },
        { _uid: '2', component: 'menu_item', label: 'New label', label__i18n__sv: ' ' }
      ]
    };
    storyblok.state.stories.push({ content: structuredClone(content), full_slug: 'settings', id: 60 });
    const { code, output } = await runScript(storyblok.url, test.info().outputPath('backup'), ['--apply']);

    expect(code).toBe(0);
    expect(getList(output, 'No Swedish for')).toContain('New label');
    expect(getList(output, 'No Swedish for')).not.toContain('Certificates');
    expect(getList(output, 'No Tagalog for')).toContain('New label');
    expect(getList(output, 'Tagalog not used')).not.toContain('Certificates');
    expect(storyblok.state.stories[0].content).toEqual(content);
    expect(storyblok.state.writes.filter((write) => write.includes('/stories/60'))).toEqual([]);
  });

  test('--apply marks the fields and saves only new translations, as a draft with a backup', async () => {
    const backup = test.info().outputPath('backup');
    const { code, output } = await runScript(storyblok.url, backup, ['--apply']);

    expect(output).toContain('is not published');
    expect(code).toBe(0);
    const getField = (block: string, field: string) =>
      storyblok.state.components.find(({ name }) => name === block)?.schema[field];
    expect(getField('hero', 'title')).toEqual({ pos: 1, translatable: true, type: 'text' });
    expect(getField('button', 'name').translatable).toBeUndefined();
    expect(getField('card', 'title').translatable).toBeUndefined();

    // Everything else is exactly as it was, and a translation that was there is kept
    expect(storyblok.state.story.content.body).toEqual([
      {
        ...HERO,
        links: [{ ...HERO.links[0], label__i18n__sv: 'Mejla mig' }],
        title__i18n__sv: 'Kompetens'
      },
      CERTIFICATES
    ]);
    const [file] = (await readdir(backup)).filter((name) => name.startsWith('home-'));
    expect(JSON.parse(await readFile(path.join(backup, file), 'utf8')).content.body).toEqual([HERO, CERTIFICATES]);
  });

  test('a second run changes nothing', async () => {
    const backup = test.info().outputPath('backup');
    await runScript(storyblok.url, backup, ['--apply']);
    storyblok.state.writes.length = 0;
    const { output } = await runScript(storyblok.url, backup, ['--apply']);

    expect(output).toContain('Nothing to change');
    expect(storyblok.state.writes).toEqual([]);
  });

  test("it stops before someone else's unpublished changes", async () => {
    storyblok.state.story.unpublished_changes = true;
    const { code, output } = await runScript(storyblok.url, test.info().outputPath('backup'), ['--apply']);

    expect(code).toBe(1);
    expect(output).toContain('has unpublished changes');
    expect(storyblok.state.writes).toEqual([]);
  });

  test('an error does not show the token', async () => {
    const { code, output } = await runScript(storyblok.url, test.info().outputPath('backup'), [], 'wrong-secret');

    expect(code).toBe(1);
    expect(output).toContain('answered 401');
    expect(output).not.toContain('wrong-secret');
  });

  test('--review writes both languages next to the English, without Storyblok', async () => {
    const backup = test.info().outputPath('backup');
    const { code } = await runScript('http://localhost:1', backup, ['--review'], '');
    expect(code).toBe(0);

    const swedish = await readFile(path.join(backup, 'review-sv.md'), 'utf8');
    expect(swedish).toContain('| What I do | Det här gör jag |');
    expect(swedish).toContain('| Show more (4 of 15) | Visa fler (4 av 15) |');
    expect(swedish).toContain('How does he use AI?<br>');
    expect(await readFile(path.join(backup, 'review-tl.md'), 'utf8')).toContain('| What I do | Ang ginagawa ko |');
  });
});
