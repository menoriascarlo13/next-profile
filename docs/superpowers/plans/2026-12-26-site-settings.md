# Site Settings Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** One "Site settings" story in Storyblok for the whole site, whose first setting is a menu that Carlo edits.

**Architecture:** `getPageProps` loads the story `settings` on the server for every page and passes only the fields in use. One pure function turns the settings, the homepage's sections and `hasBlog` into the list of menu links, or makes today's automatic menu when there are no settings. A script adds the blocks and a draft with today's menu.

**Tech Stack:** Next.js 15.5 Pages Router, React 18, TypeScript, Tailwind 3, Storyblok, Playwright.

**Spec:** [2026-12-26-site-settings-design.md](../specs/2026-12-26-site-settings-design.md)

## Global Constraints

- Follow `CLAUDE.md`. ESLint wants sorted keys, props and imports, and arrow-function components. `any` is an error in `src`.
- Without a published settings story, or with an empty `menu`, the site is exactly as it is today.
- Nothing in the new code is about Carlo. Existing anchors keep their names.
- Props are JSON: `null`, never `undefined`. Any Storyblok field can be missing, empty or blank.
- No script publishes. **Ask Carlo before any `--apply`, and before pushing or opening a pull request.**
- Never edit `src/types/storyblok/` by hand.
- Run one spec with `npm run test:e2e -- <file> --project=desktop`. It builds the site first, so stop `npm run dev`.
- Run `npm install` and `npx playwright install chromium` once: this worktree has no `node_modules`.

## Review Focus

1. The settings story has no `menu` field at all, or an item with only spaces as its label: the automatic menu, or that one link hidden. No crash. (Task 3)
2. A story link to the blog's start page, saved as `blog/`, before an article is published: hidden. (Task 3)
3. An item whose `section` is a value the code doesn't know: hidden, and it doesn't use `link` instead. (Task 3)
4. Storyblok fails to list the pages while the settings are being refreshed: the homepage and `/blog` are still refreshed, and the answer is a 500. (Task 5)
5. The script runs in a space without a homepage or a blog: it still adds the settings, with an empty menu. (Task 1)

## Files

| File                                                 | Responsibility                                               |
| ---------------------------------------------------- | ------------------------------------------------------------ |
| `scripts/storyblok-settings/{index,definitions}.mjs` | Script, its blocks and the first menu                        |
| `src/configs/const.ts`                               | `SETTINGS_STORY = 'settings'`                                |
| `src/configs/menu.ts`                                | The eight sections with their anchors, and the bar's limit   |
| `src/tools/getSections.ts`                           | Each section with its anchor, once per page                  |
| `src/custom-data/loadSettings.ts`                    | The settings story as the fields in use                      |
| `src/tools/getMenuLinks.ts`                          | The list of menu links                                       |
| `src/components/SiteHeader/`                         | Shows the list, with the Menu button when it is too long     |
| `src/page/getPageProps.ts`, `src/pages/preview.tsx`  | Load the settings; `/settings` is a 404, its preview is home |
| `src/pages/api/storyblok-revalidate.ts`              | Refresh every page after a change to the settings            |

**How tests get a menu of their own:** the live sample site keeps the automatic menu, because its published settings story is empty. `e2e/content-drafts/settings.json` holds the custom menu, so only `/preview` shows it. The second site, on port 3211, gets a menu that is too long. A missing story is tested in `e2e/loading.spec.ts`.

---

### Task 1: The script and the blocks

**Files:**

- Create: `scripts/storyblok-settings/definitions.mjs`, `scripts/storyblok-settings/index.mjs`, `e2e/setup/storyblok-settings.spec.ts`
- Modify: `package.json`, and `e2e/setup/fake-storyblok.ts` only if it lacks something these tests need

**Interfaces:**

- Consumes: `planBlocks`, `createApi`, `getToken`, `getSpaceId`, `print`, `printList` and the helpers in `storyblok-setup/fields.mjs`, as `storyblok-blog/index.mjs` does.
- Produces: the blocks `site_settings` and `menu_item`; the npm script `storyblok:settings`, with the same `--disable-warning` flag as `storyblok:translate`.

- [ ] **Step 1: Write the failing tests**, modelled on `storyblok-blog.spec.ts`:

  - `a preview changes nothing`: the output contains `site_settings` and `nothing was changed`; `writes` is empty.
  - `--apply adds the blocks and today's menu as a draft, and a second run changes nothing`: with a homepage of `hero`, `services`, `projects`, `showcase` with icons, `experience` with steps, `contact`, and a blog start page. Then `site_settings` is `{ is_nestable: false, is_root: true }` and `menu_item` the opposite. The story has `slug: 'settings'` and isn't published. Its menu, by section, is `services`, `projects`, `showcase`, `contact`, then a link with `linktype: 'story'` and `cached_url: 'blog/'`. The first item has `label: 'Services'` and `label__i18n__sv: 'Tjänster'`. The homepage is unchanged. The second run says `Nothing to change.` and `writes` is empty.
  - `an existing settings story is kept`.
  - `a space without a homepage or a blog gets an empty menu`: `menu` equals `[]` and the code is 0.

- [ ] **Step 2: Run** `npm run test:e2e -- e2e/setup/storyblok-settings.spec.ts --project=desktop`. Expected: FAIL, the script doesn't exist.

- [ ] **Step 3: Write `definitions.mjs`.** The option values are block names:

```js
export const SETTINGS_SLUG = 'settings';

export const BLOCKS = {
  menu_item: {
    label: text({ description: 'Without a label, the link is hidden', translatable: true }),
    section: {
      ...option({
        services: 'Services',
        projects: 'Projects',
        showcase: 'Skills',
        experience: 'Experience',
        assistant: 'Ask (AI chat)',
        certificates: 'Certificates',
        article_list: 'Latest articles',
        contact: 'Contact'
      }),
      description: 'A section of the homepage. The link is hidden when the section is missing or empty.'
    },
    link: {
      description: 'A page or web address, used when no section is chosen',
      show_anchor: true,
      type: 'multilink'
    }
  },
  site_settings: {
    menu: { ...blocks('menu_item'), description: 'Drag to change the order. Empty shows the automatic menu.' }
  }
};

export const EXISTING_BLOCKS = ['page'];

export const ROOTS = ['site_settings'];
```

Export `getMenu({ blogPage, body }): object[]` here too. It takes the first block of each kind that has a label in `menu.links` of `src/configs/texts/en.ts` (a `showcase` only with icons), in page order, then the blog page when there is one. The labels come from `en.ts` and `sv.ts`, and each item gets a `_uid`.

- [ ] **Step 4: Write `index.mjs`** like the blog script, passing `sections: []`. `HELP` names both commands and says that it never publishes and never changes an existing settings story. Find the homepage and blog with `findStories`, since `getStory` throws when there is none.

- [ ] **Step 5: Run the spec again.** Expected: PASS. Run `npm run lint`.

- [ ] **Step 6: Commit** `feat: add a script for the site settings in Storyblok`.

- [ ] **Step 7: Stop and ask Carlo.** Run `npm run storyblok:settings`, show the preview, and ask before `npm run storyblok:settings -- --apply`. It is safe before the code is live, since nothing reads the story yet. In this worktree, load the token with `node --env-file=<main folder>/.env.local`.

- [ ] **Step 8: Run the types script** (`npm run storyblok:types`, or as `CLAUDE.md` says for a worktree). Expected: `SiteSettingsBlok` and `MenuItemBlok` exist, and `npx tsc --noEmit` passes. Check in the editor that `link` offers an anchor for a page. Commit `chore: add the types of the site settings`.

### Task 2: Anchors for Experience and Latest articles

**Files:**

- Modify: `src/configs/menu.ts`, `src/tools/getSections.ts`, `src/components/Page/Page.tsx`, `src/custom-data/loadHome.ts`, `src/types/PagePropType.ts`, `src/components/SiteHeader/SiteHeader.tsx`, `e2e/loading.spec.ts`
- Test: `e2e/menu.spec.ts`

**Interfaces:**

- Produces, in `menu.ts`:
  - `LinkedSectionType`: the union of the eight block names. It must equal `NonNullable<MenuItemBlok['section']>`, apart from an empty value; let the type check prove it.
  - `PageSectionType = { anchor: string; label: string | null; name: LinkedSectionType }`. `label` is null for `experience` and `article_list`, which aren't in the automatic menu.
  - `getPageSection(blok: SectionBlokType, labels: LabelsType): PageSectionType | undefined`, which replaces `getMenuItem`.
- Produces: `getSections` returns `section?: PageSectionType` instead of `menuItem`. `HomeType` has `sections: PageSectionType[]` instead of `items`.

- [ ] **Step 1: Write the failing test** in `e2e/menu.spec.ts`:

```ts
test('sections outside the automatic menu can be linked to', async ({ page }) => {
  await page.goto('/#experience');
  await expect(page.locator('#experience')).toContainText('Path title');
  await expect(page.locator('#experience')).toBeInViewport();
  await expect(page.locator('#articles')).toContainText('Latest articles');
  await expect(page.locator('#experience, #articles')).toHaveCount(2);
});
```

- [ ] **Step 2: Run** the spec. Expected: FAIL, no `#experience`.

- [ ] **Step 3: Implement.** Anchors: `experience` is `experience` and has content when a step has a `title` or `note`; `article_list` is `articles` and always counts as having content here (Task 3 hides its link without articles). `Page.tsx` sets `id` and `tabIndex={-1}` for every section with an anchor, and `aria-label` only from `label`. The automatic menu takes only sections with a `label`.

- [ ] **Step 4: Run** `e2e/menu.spec.ts e2e/loading.spec.ts e2e/accessibility.spec.ts e2e/cms-blocks.spec.ts` in both projects. Expected: PASS, with the automatic menu's labels unchanged.

- [ ] **Step 5: Commit** `feat: add anchors to the experience and article sections`.

### Task 3: Load the settings and make the list of links

**Files:**

- Create: `src/custom-data/loadSettings.ts`, `src/tools/getMenuLinks.ts`, `e2e/menu-links.spec.ts`
- Modify: `src/configs/const.ts`, `src/custom-data/loadStory.ts`, `src/tools/getLinkUrl.ts`, `src/page/getPageProps.ts`, `src/types/PagePropType.ts`, `src/translations/fields.json`, `src/translations/tl.json`, `e2e/content/settings.json`, `e2e/loading.spec.ts`, `e2e/pages.spec.ts`

**Interfaces:**

- Consumes: `PageSectionType`, `LinkedSectionType` (Task 2); `SiteSettingsBlok`, `MenuItemBlok` (Task 1).
- Produces:

```ts
// PagePropType.ts
type MenuLinkType = { href: string | null; hrefLang: string | null; label: string; section: string | null };
type SettingsType = { id: number; menu: MenuLinkType[] };
// PagePropType gets `settings: SettingsType | null`

// loadSettings.ts: null when the story doesn't exist, throws on any other failure
const loadSettings: (options: { language: LanguageType; source: SourceType }) => Promise<SettingsType | null>;

// getMenuLinks.ts
type GetMenuLinksType = {
  blogLabel: string;
  hasBlog: boolean;
  home: HomeType | null;
  language: LanguageType;
  /** Of the page itself. */
  sections: PageSectionType[];
  settings: SettingsType | null;
  slug: string;
};
const getMenuLinks: (options: GetMenuLinksType) => MenuItemType[];
```

- `loadStory` takes the content type as a type parameter, with today's as the default. `getLinkUrl` gets a second parameter `language = DEFAULT_LANGUAGE`, used only for a story in `TRANSLATED_PAGES`.

- [ ] **Step 1: Write the failing tests for `getMenuLinks`** in `e2e/menu-links.spec.ts`, which calls the function without a browser:

  - `settings` null, and `menu: []`: on a page with sections, `#services` and so on, then Blog; on one without, `/#services`; under `sv`, `/sv#services`.
  - A custom menu keeps its own order and labels, and adds no Blog link.
  - A section link is `{ anchor: 'work', href: '#work' }` on the homepage, and `/#work` without `anchor` on any other page, also when that page has a `projects` block of its own.
  - Hidden: a section the homepage lacks; `section: 'gone'` with a valid `href`; a blank label; `href: null`; `/blog` and `/blog#more` with `hasBlog: false`; `article_list` with `hasBlog: false`.
  - Two items with the same address give the first only. If every item is hidden the result is `[]`.

- [ ] **Step 2: Write the failing tests for loading** in `e2e/loading.spec.ts`, with a settings story on its own server:

  - `an article is an error ... when "settings" fails`: add `settings` to the existing list of names.
  - Without the story, `settings` is null and the page still loads. With one that has no `menu` field, it equals `{ id, menu: [] }`.
  - An item with a story link `blog/` gives `href: '/blog'` and `hrefLang: null` in English, `'en'` in Swedish and Tagalog.
  - A story link to `home` gives `/sv` in Swedish. A story link with `anchor: 'part'` ends with `#part`. A `javascript:` address gives `href: null`.
  - In Tagalog, a label in `TAGALOG_TEXTS` is translated and another stays in English. In Swedish the request has `language=sv`, and an emptied label is the English one.
  - Labels are trimmed.

  In `e2e/pages.spec.ts`: `/settings` is a 404.

- [ ] **Step 3: Run** the three specs. Expected: FAIL.

- [ ] **Step 4: Implement.** `getPageProps` returns null when the content type isn't `page` or `article`, after the check that throws on an outage. It loads the settings in the existing `Promise.all`. Add `"menu_item": ["label"]` to `fields.json`, and the seven labels to `tl.json` with the texts of `menu` in `src/configs/texts/tl.ts`.

- [ ] **Step 5: Prepare the sample site.** `e2e/content/settings.json` becomes `{ "_uid": "settings", "component": "site_settings", "menu": [] }`.

- [ ] **Step 6: Run** the three specs and `e2e/seo-files.spec.ts`. Expected: PASS. Run `npx tsc --noEmit`.

- [ ] **Step 7: Commit** `feat: load the site settings`.

### Task 4: Show the menu, also when it is too long

**Files:**

- Create: `e2e/content-drafts/settings.json`, `e2e/content/long-menu.json`, `e2e/support/long-menu-settings.json`, `e2e/site-settings.spec.ts`
- Modify: `src/components/SiteHeader/SiteHeader.tsx`, `src/components/SiteHeader/MenuDrawer.tsx`, `src/components/Page/Page.tsx`, `src/components/Article/Article.tsx`, `src/page/Pages.tsx`, `src/configs/menu.ts`, `src/pages/preview.tsx`, `src/hooks/useLiveStory.ts`, `e2e/support/storyblok-server.js`, `playwright.config.ts`

**Interfaces:**

- Consumes: `getMenuLinks`, `SettingsType`, `SETTINGS_STORY` (Task 3).
- Produces: `isTooWide(labels: string[]): boolean` in `menu.ts`; `useLiveStory(story, settingsId?: number)`. `Page`, `Article` and `SiteHeader` get `settings`. `SiteHeader` gets `sections: PageSectionType[]` instead of `items`.

- [ ] **Step 1: Write the draft settings.** The menu, in this order: "My work" to `projects`, "Path" to `experience`, "Blog posts" to the story `blog/`, "Example" to `https://example.com`, an item with a blank label to `contact`, and "Services" to `services`.

- [ ] **Step 2: Write the failing tests** in `e2e/site-settings.spec.ts`, on `/preview` as in `preview.spec.ts`:

  - The menu of the homepage is `['My work', 'Path', 'Blog posts', 'Example', 'Services']`, in the bar and in the drawer, with the addresses `#work`, `#experience`, `/blog`, `https://example.com`, `#services`.
  - The preview of `blog/project-story` shows the same labels, with `/#work`.
  - Clicking "Path" shows `#experience` right below the bar, and marks that link with `aria-current="location"`.
  - At the bottom of the homepage the current link is the one whose section is last on the page (`#experience`), not the last in the menu.
  - `/preview?slug=settings` shows the homepage's `h1`.
  - The live homepage still shows the automatic menu.
  - In the editor (`openVisualEditor`), a `change` event with the settings story's id reloads the page.
  - Too long: a unit test that today's labels in all three languages give `isTooWide` false, and twelve labels of ten letters give true.

- [ ] **Step 3: Run** the spec. Expected: FAIL.

- [ ] **Step 4: Implement the menu.** The anchors for `useCurrentSection` stay in page order, filtered to those in the menu. `preview.tsx` turns the slug `settings` into the homepage. `useLiveStory` also reloads for `settingsId`.

- [ ] **Step 5: Implement the limit.** The length of a menu is its number of characters plus 2 for each link; today's Swedish menu, the longest, is 65. Measure the free space in the bar at 1200px with that menu, and set `MAX_BAR_LENGTH` to 65 plus the free pixels divided by 12, rounded down. Above it, the button shows and the links, language picker and toggle in the bar are hidden at every width, and the drawer no longer closes on wide screens.

- [ ] **Step 6: Test the limit in the browser.** The site on port 3211 gets a long menu: a variable `SETTINGS_FILE=long-menu-settings` on the stand-in server at port 4011 makes it serve `e2e/support/long-menu-settings.json` as the published `settings`. Its page is the new `e2e/content/long-menu.json`, a `page` with a headline, which only port 3211 may open because the two sites share their saved pages. At 1280px: the Menu button is visible, the links in the bar aren't, the drawer opens with all twelve links, stays open, and closes with Escape. At 320px the page has no horizontal scrolling. With JavaScript turned off, the bar is the same, so nothing jumps.

- [ ] **Step 7: Run** `e2e/site-settings.spec.ts e2e/menu.spec.ts e2e/menu-drawer.spec.ts e2e/preview.spec.ts e2e/live-editing.spec.ts e2e/languages.spec.ts` in both projects. Expected: PASS. Look at the bar yourself at 1200px in Swedish and Tagalog, in light and dark mode.

- [ ] **Step 8: Commit** `feat: show the menu from the site settings`.

### Task 5: Refresh every page after publishing the settings

**Files:**

- Modify: `src/pages/api/storyblok-revalidate.ts`, `e2e/revalidate.spec.ts`, `e2e/support/storyblok-server.js`

**Interfaces:**

- Consumes: `sitemapData(): Promise<{ path: string }[]>`, `SETTINGS_STORY`.

- [ ] **Step 1: Protect the tests of the second site.** Refreshing every page on port 3210 would also overwrite the saved pages that only port 3211 opens. The stand-in server therefore leaves those stories (`no-key`, `long-menu`, and any other that `grep -rn 3211 e2e` shows) out of its lists. They can still be opened by address.

- [ ] **Step 2: Write the failing tests** in `e2e/revalidate.spec.ts`:

  - `publishing the settings refreshes every page`: with `{ full_slug: 'settings' }` the status is 200, and `refreshed` contains `/`, `/sv`, `/tl`, `/blog` and `/blog/project-story`, each once, and not `/settings`.
  - The same with `old_full_slug: 'settings'` and another `full_slug`, which is a moved settings story.
  - `the homepage is refreshed when the list of pages fails`: the stand-in server answers its lists with a 500 for this test. Give the route's code a server of its own, as `loading.spec.ts` does, with a fake `res` that records `revalidate`. Expected: `/`, `/sv`, `/tl` and `/blog` are refreshed, and the status is 500 with `failed` containing `/settings`.

- [ ] **Step 3: Run** the spec. Expected: FAIL.

- [ ] **Step 4: Implement.** When one of the slugs is `SETTINGS_STORY`, take it out and add the paths of `sitemapData`, encoded like the others. Import `@/services/storyblok`. Refresh five pages at a time, because each asks Storyblok several things and the limit is per second. Keep the answers as they are.

- [ ] **Step 5: Run** the spec in both projects. Expected: PASS, including the old tests.

- [ ] **Step 6: Commit** `feat: refresh every page after the settings change`.

### Task 6: The translate script, the documentation and the checks

**Files:**

- Modify: `scripts/storyblok-translate/index.mjs`, `e2e/setup/storyblok-translate.spec.ts`, `CLAUDE.md`

- [ ] **Step 1: Write the failing test:** with a settings story, the preview of `storyblok:translate` lists a menu label without Tagalog under "No Tagalog for", lists one without `label__i18n__sv` under "No Swedish for", and doesn't list used labels under "Tagalog not used". `--apply` never writes to the settings story. Without that story, the output is as it is today.

- [ ] **Step 2: Run** `e2e/setup/storyblok-translate.spec.ts`. Expected: FAIL. Implement it, only adding to those reports. Expected: PASS.

- [ ] **Step 3: Update `CLAUDE.md`:** the command; a section "Site settings" (what is in the story, how to add a setting in the blocks, `loadSettings` and `SettingsType`, never a secret in it, drafts in the tests); Menu (custom and automatic menu, the eight anchors, `MAX_BAR_LENGTH`); Languages (labels); Previews (`slug=settings`, changes after saving); Caching (every page is refreshed); E2E tests (port 3211 has the long menu, and its pages are left out of the lists).

- [ ] **Step 4: Run every check:** `npm run lint`, `npx tsc --noEmit`, `npm run test:e2e`, `npm audit --omit=dev`. Then axe and Lighthouse on the homepage and an article, as in `CLAUDE.md`, and the menu by keyboard.

- [ ] **Step 5: Commit** `docs: describe the site settings`. Run `/security-review`, since an API route changed.

- [ ] **Step 6: Ask Carlo** before pushing and opening the pull request `feat: edit the menu in Storyblok` (version: minor). After it is live, Carlo publishes the story "Site settings". Check then that the menu, the Swedish labels and an article are right.
