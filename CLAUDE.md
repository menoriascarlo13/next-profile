# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

A personal profile/portfolio site: Next.js 15.5 **Pages Router** (not App Router), React 18, TypeScript, Tailwind 3. All page content comes from Storyblok (headless CMS).

## Commands

```bash
npm install            # Node 24
npm run dev            # http://localhost:3000
npm run build
npm run lint
npm run test:e2e       # needs: npx playwright install chromium (once)
npx tsc --noEmit       # needs next-env.d.ts, which dev/build generates
npm run prettier:fix   # or prettier:check
npm run storyblok:setup # preview of the Storyblok changes, see below
npm run storyblok:blog # preview of the blog's blocks, see below
npm run storyblok:settings # preview of the site settings, see below
npm run storyblok:types # after a block changes in Storyblok, see below
npm run storyblok:translate # preview of the Swedish texts, see Languages
npm run share-card     # draws the pictures for shared links, see Web standards
```

- `engines.node` in `package.json` also sets the Node version Vercel builds with, overriding its project settings.
- Don't install with `--legacy-peer-deps`: it skips `@typescript-eslint/eslint-plugin` and ESLint fails to load.
- `eslint-config-next` stays at 13.4.6 on purpose: version 15 needs a `react-hooks` plugin version that conflicts with the Airbnb config.
- The only tests are the Playwright e2e tests in `e2e/`; there are no unit tests.

`NEXT_PUBLIC_STORYBLOK_TOKEN` must be set (e.g. in `.env.local`) for any content to load. `NEXT_PUBLIC_SITE_URL` (the public address, e.g. `https://example.com`) is optional; canonical and `og:url` tags, the share card and the sitemap only exist when it is set. `STORYBLOK_WEBHOOK_SECRET` (server only) lets Storyblok refresh pages after publishing, see Caching. `STORYBLOK_PREVIEW_SECRET` and `STORYBLOK_PREVIEW_TOKEN` (server only) turn on draft previews, see Previews. `ANTHROPIC_API_KEY` (server only) turns on the AI chat; without it the `assistant` section and its menu link are hidden. The build succeeds without the Storyblok token, because no pages are prerendered (`paths: []`, `fallback: 'blocking'`), so a passing build does not show that pages render.

## Architecture

Every page is served by `src/pages/[[...slug]].tsx`. There are no per-page route files; new pages are created in Storyblok.

1. `getStaticProps` calls `src/page/getPageProps.ts`, which loads the story through `src/page/pageSettings.ts` and `src/custom-data/storyblokData.ts`.
2. `storyblokData` turns the slug into a Storyblok story path (`/` becomes `home`) and fetches it: `draft` in development, `published` in production.
   An address that `isSafeSlug` doesn't allow is a 404, before anything is sent.
3. `src/page/Pages.tsx` renders the story through `useLiveStory` (live editing in the Storyblok editor; Storyblok's own `useStoryblokState` resets every change) and `<StoryblokComponent>`.
4. The root blok is `page` (`src/components/Page/Page.tsx`), which renders each blok in `body`.
5. Blok names resolve to React components through the map in `src/configs/components-config.ts`.

`src/services/storyblok.ts` sets up the one Storyblok client. Import it in every route that loads content, and don't call `storyblokInit` anywhere else.

`src/pages/robots.txt.ts` and `src/pages/sitemap.xml.ts` are for search engines. The sitemap lists every published story whose content type is `page` or `article`, so new pages appear in it by themselves after about an hour.

### Languages

English is at `/`, Swedish at `/sv` and Tagalog at `/tl`, through the `i18n` setting in `next.config.js`. Visitors are never redirected by their browser's language. `src/configs/languages.ts` holds the languages, the addresses and `TRANSLATED_PAGES`: any other page exists in English only and gives a 404 under `/sv` and `/tl`.

- **Page text:** Storyblok's free plan has room for one language besides English. Swedish is in Storyblok, in the field's translation. Tagalog is in `src/translations/tl.json`, by the exact English text, so it can't be edited in Storyblok. `src/custom-data/loadStory.ts` puts both together on the server. Load stories through it, never with the client directly.
- Give long Swedish words a soft hyphen (`\u00ad`), so they break on phones instead of being cut off.
- Text without a translation shows in English. When an English text changes, `/tl` shows the new English text, but `/sv` keeps the old Swedish one until someone updates it.
- `src/translations/fields.json` lists the translated fields by block. Certificates and tool names stay in English. Add the text fields of a new block there.
- The menu's labels are translated like page text: Swedish in the settings story, Tagalog in `tl.json`. `storyblok:translate` only reports which are missing.
- **Text in the code:** `src/configs/texts/`, read with `useTexts()`. `en.ts` sets the type, so a text missing in another language fails the type check. Never write visitor text in a component.
- While someone types in the Storyblok editor, `src/tools/pickLanguage.ts` picks the Swedish text in the browser. After saving, the page comes from the server again.
- Images' `alt` text is English in Storyblok. Drawings and the photo have translated labels in the text files.
- A story's `full_slug` starts with the language in Swedish (`sv/home`). Use the `slug` from the address instead.
- `src/components/LanguagePicker/` has the dropdown in the bar and the row in the phone drawer. Both use plain links on purpose: the page loads again, so its animations and chat start fresh. The links are always in the HTML, for search engines. A click adds the section from the address (`/#work` becomes `/sv#work`).
- To add a language: its code in `next.config.js` and `LANGUAGES`, a text file in `src/configs/texts/`, and its page text. Then check that the menu bar still fits at 1200px.
- `npm run storyblok:translate` previews, `-- --apply` marks the fields and saves the Swedish texts from `src/translations/sv.json` as a draft. It never replaces a translation, and never publishes. The preview also lists texts missing in either language. Ask before `--apply`.
- `-- --review` writes a page per language to `storyblok-backups/` for a fluent reader. Have new texts read by one before they go live.
- In the e2e tests, `TAGALOG_TEXTS` replaces `tl.json` with `e2e/translations/tl.json`, because the sample content has other text. Never set it in production.

### Blog

`/blog` is a `page` with an `article_list`, and `/blog/<slug>` an `article`, the second content type. Both exist in English only.

- `src/page/getPageProps.ts` loads everything besides the story: the articles, the homepage's menu and contact block, dates as text, and coloured code. It returns null for a 404 and throws on any other failure.
- Ask Storyblok through `src/custom-data/askStoryblok.ts`, which tries again after "too many requests" (429). The limit is per second and strictest for long lists, so only a page with an `article_list` loads every article.
- `getPageProps` refuses addresses that `isSafeSlug` doesn't allow, before anything is sent to Storyblok.
- `src/tools/getArticleCard.ts` turns an article into a card and sorts them, newest first. Without a `date` the first publication date counts, and without a `title` the story's name.
- `src/components/Article/` has the page and its blocks. `src/configs/article-blocks.ts` maps the blocks inside an article, `components-config.ts` the ones on a page.
- `/blog` and the articles end with the homepage's contact block (`ContactSection`), unless the page has its own.
- `RichText` turns Storyblok's text into React elements. Anything it doesn't know shows as text. Never use `renderRichText`, which gives HTML.
- `src/custom-data/highlightCode.ts` colours code with Shiki, on the server only. Import only types from it in components, or Shiki ends up in the browser's files. The colours are the `--code-*` variables in `custom-components.css`. To add a language, add it there and as an option in Storyblok.
- `getImageSize` reads an image's size from its address, so the page keeps room for it.
- `Seo` uses an article's title, summary, date and cover, and `seo_description` on every page but the homepage.
- Nothing about the site's owner belongs in blog code, since it is meant for reuse.

### Previews

The live site shows only published stories. `src/pages/preview.tsx` shows any page as it is saved in Storyblok, in English, with `getServerSideProps` and the same components. In Storyblok the preview address is `https://<site>/preview?secret=<STORYBLOK_PREVIEW_SECRET>&slug=`, and the editor adds the slug.

- Without both variables, or with a wrong secret, it is a 404. `STORYBLOK_PREVIEW_TOKEN` is a Storyblok token of the type "preview".
- `NEXT_PUBLIC_STORYBLOK_TOKEN` must be of the type "public" in Vercel: visitors can see it, and a "preview" one would let anyone read drafts. Development loads drafts, so `.env.local` needs a "preview" one in it.
- The token and the secret must never be in the props or a log. Next.js itself puts the page's address, with the secret, in the page's data.
- Links in a preview are plain links to the live pages, so a link to a draft gives a 404.
- A change to the site settings shows after saving, not while typing.
- The drafts in the e2e tests are in `e2e/content-drafts/`, and only what differs from `e2e/content/`.

### Homepage sections

`Page.tsx` groups the blocks into full-width sections, and `src/configs/sections.ts` sets each section's background, spacing and heading size.

- An `experience` block with `steps` is a section of its own. Without steps it is only a heading (Launch 1): it joins the block after it, skipping any `spacer` in between, and takes that block's background. This depends on the order of the blocks, never on their text. The heading is dropped when that block has its own `title` (`certificates`, `services`, `projects`, `assistant`, `article_list`).
- `contact` without a heading block in front of it shows its own `title` as the heading and its links as buttons.
- A `showcase` with icons is a logo grid on `paper`, with each logo's alt text as its name and `tools` as labels below; one without icons is text on mango (`xp`, dark in dark mode).
- `src/configs/menu.ts` gives eight sections an anchor, by block name, and only while they have content (`article_list` always, since its block doesn't show whether there are articles). Those outside the automatic menu get their name for screen readers from `menu.sections` in the texts. They are the same as the options of `menu_item.section` in Storyblok. The anchor is on the `<section>` that `Page.tsx` puts around each group of blocks and their CMS bars, so blocks set no `id` themselves. Never rename an anchor, because people share links to them.
- `CmsToggle`, under the `hero`, shows a `CmsBar` above every block with its name and real field names. New blocks get one by themselves.
- `card.short_title` is shown instead of `title`, but the certificate filters keep using `title` and `description`.
- `article_list` shows the newest articles, as many as its `limit`, or all without one. Without articles it is hidden on the homepage and says so on other pages.
- `spacer` renders nothing. It stays registered because Storyblok pages still use it.
- A new block gets the `ground` background unless it is added to `sections.ts`. The block itself sets no background or outer spacing.
- `src/configs/certificates.ts` holds the certificate filters and their keywords. The filter names are the same in every language.
- `src/configs/logos.ts` corrects logo files that need darkening or cropping, found by file name. If one is re-uploaded under another name, update it there.

### Light and dark mode

Visitors choose Light, Device or Dark. Device follows their phone or computer and is the default. The choice is `data-theme` on `<html>` and `theme` in `localStorage`.

- **Colours:** a colour that differs between the modes has a name for its use. The values are CSS variables in `src/styles/custom-base.css`, and `tailwind.config.js` makes them classes, such as `bg-ground` and `text-ink`. New components must use these names, and never `dark:` or a fixed colour:

| Name                      | Use                                                            |
| ------------------------- | -------------------------------------------------------------- |
| `ground`                  | The page, the top bar, projects, chat section and contact      |
| `deep`                    | CMS strip, chat box, drawer, open lists, small bar and code    |
| `tint`, `paper`           | Light sections: services and certificates, skills and articles |
| `ink`, `on-ink`           | Text, borders and filled buttons on those, and text on `ink`   |
| `label`                   | Tool labels, code inside text, borders of article images       |
| `field`, `field-line`     | Background and border of inputs                                |
| `tile`                    | Behind each skill logo                                         |
| `xp`, `xp-ink`, `xp-disc` | Experience: background, text and line, circles                 |

- `lilac`, `mango`, `ube` and `ube-dark` are the same in both modes. Use them only for what doesn't change: mango buttons, the visitor's chat message, the CMS bars, and lilac text and borders on `ground` and `deep`.
- The dark values are in `custom-base.css` twice, for Dark and for Device on a dark device. Change both. `--ground` is also in `src/configs/theme.ts`, for the browser's own bar on phones. `e2e/theme.spec.ts` checks that they agree.
- The `dim` class makes drawings and certificates a little darker in dark mode. Never recolour or invert pictures.
- The script in `_document.tsx` sets the choice before anything is drawn. Don't read the choice on the server or in a cookie, since the pages are static.
- `useTheme` gives the choice, but only after React has started. Anything visible must follow `data-theme` in CSS instead, like `ThemeToggle`, or it flashes.
- The colours change at once. An element with a `background-color` or `color` transition would lag behind, so fade the `opacity` of a layer instead, like `.menu-bar::before`.
- Printing always uses the light colours.

### Menu

The menu comes from the site settings in Storyblok (see Site settings). `src/tools/getMenuLinks.ts` makes the links:

- **With links in the settings**, those are the whole menu on every page, in their order. A link is hidden without a label or a safe address, when the homepage doesn't have its section, and when it leads to the blog before an article is published.
- **Without**, the menu is automatic: a link for each section that has a label in `src/configs/texts/`, then the Blog link once `/blog` and an article are published. A page without such sections shows the homepage's, with full addresses (`/#work`).
- The drawer shows the page's contact links, or else the homepage's. The name leads to the top on the homepage and to the homepage elsewhere.
- When the labels are too long for the bar, the button and the drawer are used at every width. `isTooWide` estimates that from the labels, so the server knows it too. After a change to the bar or its font, check `BAR_SPACE` and the letter widths in `menu.ts` at 1200px.

`SiteHeader` is the sticky top bar and `MenuDrawer` the drawer on phones and tablets (below 1200px, `WIDE_SCREEN` in `menu.ts` and `wide` in `tailwind.config.js`, since the labels and the toggle don't fit before that). Both show the same list of links. The styles are the `menu-*` classes in `custom-components.css`, the movement is in `animations.css`.

- The `<header>` keeps its full height and only the bar inside it shrinks, so the page never moves. The heights are `--bar-height` and `--bar-height-small` in `custom-base.css`.
- `position: sticky` stops working when a parent has `overflow: hidden` or `auto`. Use `overflow: clip` on page wrappers.
- An `IntersectionObserver` on a 24px marker shrinks the bar, and `useCurrentSection` finds the section on screen. Don't set React state on scroll events.
- Sections and controls in `<main>` have `scroll-margin-top`, so they stop below the bar. Don't use `scroll-padding` on the page: focus in the bar would then scroll it.
- The drawer is a `<dialog>` opened with `showModal()`. Its status goes `closed`, `opening`, `open`, `closing`, with `dragging` during a gesture. It closes only after it has slid out. The header has `pointer-events: none`, so the open dialog turns them on again.
- `src/hooks/useDrawerDrag.ts` holds the gestures. During a drag it writes the position straight to the elements; on release it only sets the status. `src/tools/shouldOpenDrawer.ts` decides whether it opens or closes.
- The drawer never opens from the edge of the screen, which phones use for back and forward.
- `e2e/menu-drawer.spec.ts` sends real touches, in Chromium only. After a change to the gestures, also try them in Safari on an iPhone or in the simulator.

### Site settings

The story `settings` in Storyblok (block `site_settings`) holds what belongs to the whole site, so far only the menu. It has no page: `/settings` is a 404, and its preview shows the homepage.

- To add a setting: its field in `scripts/storyblok-settings/definitions.mjs` and in Storyblok, `npm run storyblok:types`, then the value in `SettingsType` and `src/custom-data/loadSettings.ts`. Every page gets it as `settings`.
- Everything must work without the story, which `loadSettings` gives as null. Any other failure throws, so the last good page stays cached.
- Visitors can read everything in it. Never put a secret there.
- `npm run storyblok:settings` adds the blocks, and the story as a draft with the automatic menu. It only previews; `-- --apply` makes the changes. It never publishes and never changes a story that is there. Ask before `--apply`.

### Animations

All movement is CSS in `src/styles/animations.css`, with no library. An element's normal style is its finished look, and only a keyframe's `from` holds the start, so the page is complete without JavaScript, with reduced motion and on paper. Keep every animation inside the `prefers-reduced-motion: no-preference` query there, and check the same setting before any scripted movement.

- `src/hooks/usePlayOnView.ts` runs once, in `Page.tsx`, for everything inside `<main>`. Blocks only add attributes: `data-enter='title'` on a heading, `data-enter=''` on an item, `data-anim=''` on a scene and `data-replay=''` on the card around it (plays again on mouse hover). A new block needs the first two to enter like the rest.
- The hook adds the classes `enter`, `hold`, `play` and `wait` in the browser. They must never be in the server HTML.
- Until the hook has started, `[data-enter]` items stay hidden, so their finished look doesn't flash. They appear by themselves after 3 seconds if the scripts fail.
- The headline and photo in the `hero` play from CSS alone. `getTitleWords.ts` guesses which words are on the second line.
- Delays, durations and distances go through `src/tools/getTiming.ts`. Everything plays once, within 2.5 seconds. Only the dots of the chat repeat.
- `src/components/Drawings/` holds the ten animated drawings (360 x 240, the colours in `colors.ts`, Arial). `objects.tsx` has the things that are in more than one drawing, such as the armchair and the shop. `service.animation` and `project.animation` in Storyblok pick one by the names in `Drawings/index.ts`. Without a name, or with an unknown one, `Illustration` shows `image`. `image.alt` is the label in both cases.
- To add a drawing: the component, its name in `Drawings/index.ts`, its still image in `public/illustrations/`, its label in `src/configs/texts/`, and the option in `ANIMATIONS` in `scripts/storyblok-setup/definitions.mjs`. The setup script doesn't add options to a field that exists, so add that one in Storyblok by hand and run `npm run storyblok:types`; the type check then fails until the option has a drawing. The finished drawing must look the same as its still image, which `e2e/animations.spec.ts` checks with `drawings.json` and `drawings-still.json`.
- Certificates slide with the View Transitions API (`src/tools/startTransition.ts`). Only they have a `view-transition-name`; the root has none, so the rest of the page doesn't fade.

### AI chat

`src/blocks/Assistant.tsx` posts a question to `src/pages/api/assistant.ts`, which asks Claude Haiku 5.5 (`src/assistant/`).

- The page sends its language with the question. Claude gets the homepage in that language and answers in it.
- Claude may use only the published homepage text and `src/configs/assistant-facts.ts`. Update the facts there.
- `getStaticProps` passes only whether the key exists (`hasAssistant`). After adding or removing the key, redeploy.
- The limits are in `src/configs/assistant.ts`. Visits are counted in memory per server instance, so the limit per visitor is approximate. The spending limit in the Claude Console is what caps the cost.
- Never log questions: visitors can type private details.

### Live editing

`src/hooks/useLiveStory.ts` shows what someone types in the Storyblok editor, through `@storyblok/preview-bridge`. Visitors never download it.

- `bridge: false` in `src/services/storyblok.ts` stops `@storyblok/react` from also loading the bridge as a script from Storyblok. A second bridge doesn't start while the first exists, so the hook destroys its own when the page changes.
- Saving and publishing reload the page. On the live site, a saved draft then disappears from the preview until it is published, unless the page is open through `/preview`.
- The version is pinned. Update it by hand when Storyblok changes its editor, then try it in the real editor: the tests only imitate that side.

### Accessibility checker

The A11y tab in the Storyblok editor checks the page with `@storyblok/accessibility-checker`, which `src/hooks/useAccessibilityChecker.ts` loads. Visitors never download it.

- `src/tools/isInEditor.ts` tells whether the page is open in the editor. Use it only in effects.
- Entrance animations are off there (`data-still` on `<main>`), because axe skips the contrast of text that is still hidden. Only the headline and photo play.
- A finding is linked to its block through the attributes from `getEditable`. Storyblok sends the data for them only with drafts, so `src/tools/addEditable.ts` adds it in the editor.
- A check sees what the preview shows. On the live site that is the published text plus what is being typed, not a saved draft.
- The package's version is pinned, because it is still below 1.0.
- `openVisualEditor` in `e2e/support/editor.ts` stands in for the editor in the tests, for live editing too. The bridge and the checker are the real ones.

### Storyblok setup script

`npm run storyblok:setup` adds the Launch 2 blocks, fields, drawings and text, the Launch 3 `animation` field and its values, and the Launch 5 drawings, through the Management API. It only previews; `-- --apply` makes the changes, and `-- --apply --remove-old` also takes the replaced Launch 1 blocks off the page.

- It reads `STORYBLOK_PERSONAL_ACCESS_TOKEN` from `.env.local`. That token can change the whole space: never commit it, add it to Vercel or use it in `src/`.
- It sets `animation` only where one of our drawings is the `image`.
- It replaces the first drawings with the Launch 5 ones. Some have the same name, so it recognises the old ones by the size in their address (`360x240`). The old files stay in Storyblok.
- It fills empty fields and replaces only text that is still exactly the Launch 1 text. It saves a draft, never publishes, and stops when someone else's changes are unpublished. Backups go to `storyblok-backups/`.
- Ask before running it with `--apply`.
- The blocks and content are in `scripts/storyblok-setup/definitions.mjs`, the drawings in `public/illustrations/` (viewBox 360 x 240, saved as 720 x 480, flat shapes, Arial for text).

### Blog script

`npm run storyblok:blog` adds the blog's blocks and fields, and the page `/blog` as a draft. It only previews; `-- --apply` makes the changes. It shares the code of the setup script, but has nothing about this site in it, so it also works on a client's space.

- `STORYBLOK_SPACE_ID` picks the space for all the Storyblok scripts. The default is this site's.
- The space needs the blocks `page` and `headline`. It never publishes and never changes the homepage.
- Ask before running it with `--apply`.

### Block types

`npm run storyblok:types` writes a type for every block in Storyblok to `src/types/storyblok/`. Run it after changing a block or field there, then `npx tsc --noEmit` lists the code that no longer matches.

- It only reads from Storyblok, with the same `STORYBLOK_PERSONAL_ACCESS_TOKEN`. In a worktree without `.env.local`, use `node --env-file=<main folder>/.env.local scripts/storyblok-types/index.mjs`.
- The files are generated: commit them, but never edit them. ESLint and Prettier skip them.
- The names end in `Blok`, e.g. `HeroBlok`. `src/types/Blok.ts` has the shared ones, such as `BlockPropsType` for the props of a block.
- `any` is an ESLint error in `src`. Use `unknown` for data of unknown shape.
- The Storyblok CLI has its own `package.json` and lockfile in `scripts/storyblok-types/`, so it is never installed with the site. The script installs it on its first run and never gives it the token.

Note the similar names: `src/page/` holds the shared page component and data loading, `src/pages/` holds Next.js routes.

### Adding a block

Create the component in `src/blocks/`, typed with `BlockPropsType<NameBlok>` and spreading `{...getEditable(blok)}` on its root element, then register it in `components-config.ts`. Create the block in Storyblok and run `npm run storyblok:types` first, or the type doesn't exist. The key must match the component's technical name in Storyblok, and the `blok` fields are defined there, not in this repo.

Then add the block to `e2e/content/home.json` and its checks to `e2e/blocks/<name>.spec.ts`. The e2e tests fail until both exist. Also add it with blank fields to `e2e/content/empty.json`, and with blank list items to `blank-items.json` if it has a list.

A block for inside an article goes in `src/components/Article/` and `article-blocks.ts`, typed with `ArticleBlockPropsType`. Add it to a sample article in `e2e/content/blog/`, with blank fields to `empty-article.json`, and its checks to `e2e/article.spec.ts`.

### E2E tests

`npm run test:e2e` builds the site and tests the production build on desktop and mobile sizes. To run part of it: `npm run test:e2e -- e2e/blocks/hero.spec.ts --project=mobile`.

- **Content** comes from `e2e/content/<slug>.json`, never from Storyblok, so no token is needed. `e2e/support/storyblok-server.js` serves it, and `STORYBLOK_API_URL` points the site there. Never set that variable in production.
- The tests build with Arial instead of the site's fonts (`e2e/support/google-fonts.js`), so they don't depend on Google Fonts.
- `e2e/loading.spec.ts` runs the loading code itself against a server of its own, for failures the shared one can't imitate.
- The tests can't notice a field renamed in Storyblok, only `npm run storyblok:types` and the type check can. When the CMS fields change, update the sample content to match.
- Import `test` and `expect` from `e2e/support/test.ts`. It also fails a test on browser errors and on requests to other hosts.
- `test.fail()` marks a known bug. Once the bug is fixed the test reports it, and the marker should be removed.
- A test can change a story while running: `PUT` or `DELETE` `http://localhost:4010/test/stories/<slug>`. Give it a slug of its own per project, since the tests run at the same time.
- `e2e/support/claude-server.js` stands in for the Claude API. A second copy of the site on port 3211 runs without a key, a webhook or preview secret, or a blog page (`MISSING_STORIES` on a second stand-in server). Both copies share their saved pages, so test the second one on a page that only it opens, such as `/no-key`.
- The live sample site has the automatic menu. `e2e/content-drafts/settings.json` has a menu of its own, so only `/preview` shows it. A third copy, on port 3212, has a menu that is too long for the bar. Pages that only the other copies open must be in `UNLISTED_STORIES` in `storyblok-server.js`, or a refresh of every page by the first copy replaces them.
- `e2e/setup/` tests the Storyblok setup and types scripts against a fake Management API.
- The tests replace `.next`. Stop `npm run dev` first. Afterwards delete `.next` and run `npm run build` again before `next start`, or the build cache keeps the test font.

`src/blocks/` is for CMS sections and `src/components/` for reusable UI, though `hero`, `headline` and `page` are registered bloks that live in `src/components/`.

### Caching

In production pages stay cached until Storyblok's webhook calls `src/pages/api/storyblok-revalidate.ts` after a story is published, unpublished, moved or deleted. It refreshes the homepage in every language, `/blog`, and the story itself. After a change to the site settings it refreshes every page in the sitemap, five at a time.

- The webhook's address is `https://<site>/api/storyblok-revalidate?secret=<STORYBLOK_WEBHOOK_SECRET>`. Without the variable the route refuses everything. Storyblok signs its messages only in paid plans, so the secret is in the address. Never log it.
- Storyblok doesn't try again after a failure, so pages also have `revalidate: 3600` as a backup.
- `isSecret` compares secrets. Use it in every route that needs one.

## Conventions

- **Images:** use `@/components/Image/Image`, not `next/image`. It defaults to `fill`, so the parent needs `relative` positioning and a size. Its custom loader means remote domains need no `next.config.js` entry.
- **Styling:** Tailwind classes, with optional CSS modules per component. Global element styles and the `.button` variants (`primary`, `secondary`, `checkout`) are in `src/styles/custom-*.css`. `section` is globally `position: relative`.
- **Look:** the colours (see Light and dark mode), `rounded-button` and the fonts (`font-heading`, `font-body`) are in `tailwind.config.js`. No shadows or gradients, and no movement other than under Animations. Sections with `ink` or `xp-ink` text set `--focus-color`, so the focus outline stays visible.
- **CMS links:** pass Storyblok links through `getLinkUrl`, which drops empty and unsafe addresses and gives links to a story (`blog/my-post`) their address on this site. Show links to this site with `PageLink`, not `next/link`, which on `/sv` adds the language to pages that exist in English only.
- **Logging:** use `Consoler({ type, message, err })` from `@/services/consoler`.
- **ESLint (Airbnb-based)** requires alphabetically sorted object keys, destructured keys, JSX props, interface keys and imports, plus arrow-function components.
- **Imports:** `@/*` maps to `src/*`.

## Next.js practices

Follow the [Pages Router docs](https://nextjs.org/docs/pages); many current examples are for the App Router and don't work here. Don't use Server Components, `'use client'`, Server Actions, the `metadata` export or `generateStaticParams`, and import `useRouter` from `next/router`, not `next/navigation`.

- **Routes:** every file in `src/pages/` becomes a public route, so keep components, helpers and types elsewhere.
- **Rendering:** keep pages static with `getStaticProps`. Use `getServerSideProps` only when the HTML depends on the individual request, since it gives up the static page cache.
- **Data fetching:** fetch page content in `getStaticProps`, not in `useEffect`. Call shared functions from there directly, never this site's own `/api` routes. Fetch independent data in parallel with `Promise.all`.
- **Props:** return only the fields the page needs. Props must be JSON-serializable (`null`, not `undefined`) and are sent to the browser in the HTML, so they must never contain secrets.
- **Failures:** return `notFound: true` only for a real 404. For any other failure, throw, so the last good page stays cached. Keep both behaviours in `[[...slug]].tsx`.
- **Hydration:** the first client render must match the server HTML. Don't read `window`, `localStorage`, the current date or random values while rendering; read them in an effect or pass them as props. Don't hide a mismatch with `suppressHydrationWarning`.
- **Links:** use `PageLink` (it uses `next/link`) for internal pages and a plain `<a>` for external, `mailto:` and `tel:` links. Use `router.push` only after an action, such as a form submit.
- **Head:** put page tags in `next/head` through `Seo`, with a `key` on each tag that could appear twice. `_document.tsx` is only for the `<html>` and `<body>` shell: it renders only on the server, so no event handlers or page titles there.
- **`_app.tsx`:** global CSS can only be imported here. It loads on every page, so keep it small, and don't add `getInitialProps`, which turns off automatic static optimization.
- **Environment variables:** write `process.env.NEXT_PUBLIC_NAME` in full; destructured or computed names aren't replaced in browser code. Values are fixed at build time, so redeploy after changing one.
- **Middleware:** it runs before every matching request, including cached pages. Keep it light and its `matcher` narrow, and use `redirects`, `rewrites` or `headers` in `next.config.js` for fixed rules.
- **Upgrades:** go up one major version at a time using the official upgrade guide and codemods, in a PR of its own. Version 16 removes `next lint`, so the `lint` script must change first.

## Web standards

- **HTML:** use semantic elements and landmarks, one `h1` per page, and no skipped heading levels. Use `<button>` for actions and links for navigation; add ARIA only when no native element fits.
- **Accessibility:** target WCAG 2.2 AA. Everything must work by keyboard with a visible focus style, inputs need labels, and text needs 4.5:1 contrast (3:1 for large text). Be careful with `opacity-*` on text, which lowers contrast.
- **Alt text:** the `Image` component defaults to `alt=''`, so pass real alt text for any image that carries meaning.
- **Responsive:** build mobile first, avoid horizontal scrolling at 320px, and respect `prefers-reduced-motion`.
- **CMS data:** any Storyblok field can be empty. Handle missing values instead of rendering empty elements or crashing.
- **SEO:** page metadata goes through `src/components/Seo/`.
- **Shared links:** every page shows the card in `public/share/`, except an article with a cover. `seo.shareImage` in the text files picks the one for a language. After a new photo or job title, change them in `scripts/share-card/index.mjs`, run `npm run share-card` (needs the Playwright browser and internet) and look at the result. Apps remember a preview for days, so give a changed card a new file name.

## Performance

Targets, for real visitors at the 75th percentile:

| Metric | Target        | Measures                          |
| ------ | ------------- | --------------------------------- |
| LCP    | 2.5s or less  | Main content visible              |
| FCP    | 1.8s or less  | First content visible             |
| INP    | 200ms or less | Response to clicks, taps and keys |
| CLS    | 0.1 or less   | Layout movement                   |

- **LCP:** set `priority` only on the main above-the-fold image (`Hero` does this); leave the rest lazy-loaded. Pass `sizes` that match the rendered width. Keep above-the-fold content in the server-rendered HTML, not behind an effect or a client fetch.
- **FCP:** load fonts through `next/font` in `src/services/fonts.ts`, never a stylesheet link. Avoid CSS `@import` from other domains and blocking scripts in the head; use `next/script` for third-party code.
- **INP:** keep event handlers short and split work over 50ms. Load heavy, below-the-fold or interaction-only components with `next/dynamic`. Prefer CSS to JavaScript for animation, and animate `transform` and `opacity`.
- **CLS:** reserve space for images, embeds and anything that loads late.
- Check the "First Load JS" figure from `npm run build` before and after adding a dependency.

## Checks before a PR

Always run `npm run lint`, `npx tsc --noEmit` and `npm run test:e2e`, which includes the build. `.github/workflows/checks.yml` runs the same checks on every PR.

### Accessibility and speed

For changes that affect what visitors see or load, test the production build, not `npm run dev`, whose speed scores are misleading. It needs the Storyblok token.

```bash
rm -rf .next && npm run build && npx next start -p 3111
```

Then, in another terminal, run these one at a time, since running them together skews the speed scores:

```bash
# Replace 159 with the installed Chrome's major version
npx -y -p @axe-core/cli -p chromedriver@159 sh -c 'axe http://localhost:3111 --tags wcag2a,wcag2aa,wcag21a,wcag21aa,wcag22aa --exit --chromedriver-path "$(command -v chromedriver)"'

npx -y lighthouse http://localhost:3111 --view
```

- Test each affected page, not only the home page.
- axe: add no new violations. Automated checks miss many problems, so also go through the page by keyboard.
- Lighthouse: aim for 90+ in Performance and 100 in Accessibility, Best Practices and SEO. Scores vary between runs, so repeat before calling something a regression.
- Lighthouse can't measure INP on page load. Use Total Blocking Time (200ms or less) as a stand-in, and check interactions in the Chrome DevTools Performance panel.

### Security

```bash
npm audit --omit=dev
```

- Add no new high or critical advisories. Don't run `npm audit fix --force`: it installs breaking major versions. Upgrade those packages one at a time.
- Anything named `NEXT_PUBLIC_*` is sent to the browser. Never put a secret in one, and use only a read-only Storyblok token there.
- Never commit `.env` files, tokens or keys. The GitHub repository is public.
- API routes are public: check the method, validate input, require a secret for anything that changes state, and don't return internal errors.
- Treat CMS content as untrusted: avoid `dangerouslySetInnerHTML`, sanitize it if unavoidable, and check that CMS links aren't `javascript:` URLs.
- In Claude Code, run `/security-review` on changes to API routes, middleware, environment variables or dependencies.

## Commits

Conventional Commits, enforced by commitlint. Pre-commit runs ESLint and Prettier on staged files through lint-staged. Both need `node_modules`, so run `npm install` in a new checkout or worktree before committing.

A plain `git commit` in a terminal opens a commitizen prompt; `git commit -m "..."` skips it. Hook files in `.husky/` must stay executable, or Git silently ignores them.

## Pull requests and versioning

PR titles use the same Conventional Commits format as commits: `type(optional-scope): summary`, with the summary in lower case and no full stop, e.g. `fix: correct hero image size`. PRs are squash-merged, so the title can become the commit on `main`. With a single commit GitHub suggests that commit's message instead, so keep the two the same.

The type sets the [Semantic Versioning](https://semver.org) bump:

| Title                                                              | Bump  | Use for                                                                     |
| ------------------------------------------------------------------ | ----- | --------------------------------------------------------------------------- |
| `feat!:` or any type with `!`                                      | Major | Breaking changes, e.g. renaming a blok or field that Storyblok content uses |
| `feat:`                                                            | Minor | New blocks, pages or features                                               |
| `fix:`, `perf:`                                                    | Patch | Bug fixes and speed improvements                                            |
| `docs:`, `style:`, `refactor:`, `test:`, `build:`, `ci:`, `chore:` | None  | No change for visitors or editors                                           |

- A PR takes the largest bump among its changes. Keep unrelated changes in separate PRs.
- In the description, give what changed and why, the version bump (e.g. `Version: minor`), and the results of the checks above. For a breaking change, add a `BREAKING CHANGE:` line saying what to update in Storyblok.

### Releases

Releases are automatic and need no PR. On every push to `main`, `.github/workflows/release.yml` runs [semantic-release](https://github.com/semantic-release/semantic-release), which works out the version from the commits since the last tag. If there is a bump, it commits `CHANGELOG.md`, `package.json` and `package-lock.json` straight to `main`, then creates the `vX.Y.Z` tag and GitHub Release.

- Merging a `feat`, `fix`, `perf` or breaking PR therefore releases it at once. Types with no bump release nothing.
- Don't edit the version, tags or new changelog entries by hand. The squash commit title becomes the changelog line, so write it for a reader.
- Settings are in `.releaserc.json`. Its `changelogTitle` must match the top of `CHANGELOG.md` exactly, or new entries land above the title.
- The release tools have their own `package.json` and lockfile in `.github/release/`, so they are never installed with the site.
- The workflow pushes to `main` directly. A branch rule on `main` that requires PRs or status checks would block releases.
