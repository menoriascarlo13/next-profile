# Storyblok React SDK 8 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Move `@storyblok/react` from 2.4.8 to 8.1.1 with no change for visitors or editors, and without adding rich text.

**Architecture:** Version 8 only renders. Loading content moves to the separate `@storyblok/api-client`, used on the server only. `storyblokInit` and its global list of components are replaced by a `StoryblokBlock` component made from our own map.

**Tech Stack:** Next.js 15.5 Pages Router, React 18.3.1, TypeScript 5.9.3, `@storyblok/react` 8.1.1, `@storyblok/api-client` 1.1.0, Playwright.

**Spec:** [Storyblok's migration guide](https://www.storyblok.com/docs/libraries/js/react-sdk/migration-from-v7). It starts at version 7, but everything this site uses from version 2 is in its "Removed" table.

## What was tried first

The whole change was built in a scratch copy on 2026-12-25. Lint and the type check passed, and the e2e tests gave 459 passed, 5 skipped. A build without a Storyblok token passed too. First Load JS of the page went from 127 kB to 123 kB, and `npm audit --omit=dev` reported the same two advisories before and after.

Not tried: the real Storyblok editor, the real Storyblok API, the sitemap change in Task 2 step 6 in its final form, and publishing on Vercel.

## Decisions

- **Go straight to 8.** The versions in between would each need their own changes, and 8 replaces them all.
- **TypeScript goes first, in its own PR.** TypeScript 5.1.6 can't read the new client's types; 5.3.3 is the first version tested that can.
- **The client's own cache is off (`cache: false`).** By default it keeps published content for 60 seconds, so revalidating after a publish could save the old page again.
- **The client is made on first use.** `createApiClient` throws without a token, and a build must work without one.
- **The client and `StoryblokBlock` are in separate files,** so the client never reaches the browser.
- **`Page` leaves the component map, and `Pages.tsx` renders it directly.** Storyblok's guide has the page and the map import each other, which our `import/no-cycle` lint rule rejects.
- **Components take `block` but keep the name `blok` inside** (`{ block: blok }`). That is one changed line per component, and the helpers stay as they are.
- **`getEditable` stays** instead of the new `editable` prop, because nested items such as services and steps need it anyway.
- **`useLiveStory` uses `useStoryblokEditorEvent`,** not `useStoryblokState`, because each change must go through `pickLanguage`.

## Global Constraints

- No visible change to the site, and no writes to Storyblok.
- No rich text.
- A 404 stays a 404, and any other failure still throws, so the last good page stays cached.
- `any` stays an ESLint error in `src`. Never edit `src/types/storyblok/`.
- Install without `--legacy-peer-deps`.

## Review Focus

- Publishing in Storyblok: the page shows the new content, not a cached copy. Task 2 step 3 sets this; Task 4 checks it on a preview deployment.
- More than 100 published pages: all are in the sitemap. Test in Task 2.
- A build without a token: still passes. Checked in Task 2.
- A block Storyblok has but the site doesn't: is skipped and the rest of the page shows. Test in Task 3.
- The editor showing an older version of a story sends it without content: the page stays as it is. Test in Task 3.

---

### Task 1: TypeScript 5.9.3 (its own PR)

**Files:** modify `package.json`, `package-lock.json`.

- [ ] **Step 1:** `npm install --save-exact typescript@5.9.3`
- [ ] **Step 2:** Run `npm run lint`, `npx tsc --noEmit` and `npm run test:e2e`. Expected: all pass.
- [ ] **Step 3:** Commit `build: update typescript to 5.9`, open the PR and merge it before Task 2.

Tasks 2 to 4 are one PR. The type check and the e2e tests only pass again at the end of Task 3, because the old functions disappear all at once.

### Task 2: Load content with the new client

**Files:** modify `package.json`, `src/services/storyblok.ts`, `src/custom-data/loadStory.ts`, `src/custom-data/sitemapData.ts`, `src/tools/parseStoryblokError.ts`, `src/types/Blok.ts`, `src/pages/[[...slug]].tsx`, `src/pages/api/assistant.ts`, `src/pages/sitemap.xml.ts`, `playwright.config.ts`, `e2e/support/storyblok-server.js`.

**Interfaces:** produces `getStoryblokClient()`, the default export of `src/services/storyblok.ts`, and `StoryType = Omit<Story, 'content'> & { content: PageBlok }`, with `Story` from `@storyblok/react`.

- [ ] **Step 1: Make the sitemap tests cover several pages.** In `getStories` in `storyblok-server.js`, limit `perPage` to 5, as the real API limits it to 100. Run `npm run test:e2e -- e2e/seo-files.spec.ts --project=desktop` before changing the site, and note the result: the old client may already fail with a limit it doesn't expect.
- [ ] **Step 2:** `npm install @storyblok/react@^8.1.1 @storyblok/api-client@^1.1.0`
- [ ] **Step 3: Write the client** in `src/services/storyblok.ts`. It is created once, on the first call, with exactly these options:

```ts
createApiClient({
  accessToken: process.env.NEXT_PUBLIC_STORYBLOK_TOKEN ?? '',
  // Only set by the e2e tests, to load saved content. Storyblok's own address is used otherwise.
  baseUrl: process.env.STORYBLOK_API_URL,
  // The site has its own page cache. A second one could rebuild a page with the old content after publishing.
  cache: false,
  region: 'us',
  // Fail within seconds, so a page or the chat never waits for minutes when Storyblok asks for a long pause
  retry: { limit: 2, maxRetryAfter: 2000 },
  throwOnError: true,
  timeout: 8000
});
```

Added after the final review: the limits above, and an error interceptor that hides the token, because a timeout error holds the full address. Tested in `e2e/setup/storyblok-client.spec.ts`.

- [ ] **Step 4:** Remove `import '@/services/storyblok'` from the three routes. In `playwright.config.ts`, set `STORYBLOK_API_URL` to `STORYBLOK`: the new client adds `/v2` itself.
- [ ] **Step 5:** In `loadStory.ts`, call `getStoryblokClient().stories.get(slug, { query: { cv: Date.now(), version, ...params } })` and return `data.story as StoryType`.
- [ ] **Step 6:** In `sitemapData.ts`, replace `getAll` with `stories.list({ query })`, with the same parameters plus `page`. The new client has no `getAll`. Ask for the next page until as many stories are loaded as `response.headers.get('total')` says, or a page comes back empty.
- [ ] **Step 7:** `parseStoryblokError` first checks `err instanceof ClientError` (from `@storyblok/api-client`) and returns `{ message: err.message, status: err.response.status }`. Without this, every missing page becomes a 500.
- [ ] **Step 8:** Run `npx tsc --noEmit`. Expected: errors only in the files of Task 3. Continue without committing.

### Task 3: Show blocks and live editing with version 8

**Files:** create `src/services/storyblokBlock.ts`; modify `src/configs/components-config.ts`, `src/page/Pages.tsx`, `src/components/Page/Page.tsx`, `src/components/Hero/Hero.tsx`, `src/components/Headline/Headline.tsx`, the seven blocks in `src/blocks/` that take `blok` (all but `Spacer`), `src/hooks/useLiveStory.ts`, `src/tools/getEditable.ts`, `src/types/Blok.ts`, `e2e/live-editing.spec.ts`, `e2e/cms-blocks.spec.ts`; create `e2e/content/unknown-block.json`.

**Interfaces:** consumes `StoryType` from Task 2. Produces `StoryblokBlock`, the default export of `src/services/storyblokBlock.ts`, with the extra props `hasHeading?: boolean` and `headingClassName?: string`.

- [ ] **Step 1: Give the test a new fake editor.** Version 8 no longer loads a script from `app.storyblok.com`. The bridge is in the npm package and exchanges messages with the page around it. In `openEditor`:
  - Serve a page at `http://app.storyblok.com/` with `page.route`, holding an iframe with the site's full address (`test.info().project.use.baseURL`).
  - Add `_storyblok`, `_storyblok_c=page` and `_storyblok_tk[space_id]=1` to the iframe's address. Version 8 ignores the editor without all three.
  - Wait until the outer page receives a message whose `action` is `initialized`.
  - `type(story)` posts `{ action: 'input', story }` to `window.frames[0]`, then waits 200ms as now.
  - Chromium blocks a public address from framing `localhost`, so add this at the top of the file:

```ts
test.use({ launchOptions: { args: ['--disable-features=LocalNetworkAccessChecks'] } });
```

- [ ] **Step 2: Add two tests.**
  - `live-editing.spec.ts`, "a story sent without content is ignored": send `{ ...home, content: undefined }` and expect the `h1` to keep `hero.title`.
  - `cms-blocks.spec.ts`, "a block the site doesn't know is skipped": open `/unknown-block`, whose content is a `hero`, a block named `not-on-the-site` and a `services`. Expect the text of the hero and of the services.
- [ ] **Step 3: Write `storyblokBlock.ts`** with `defineStoryblokBlocks<ExtraPropsType>(() => ({ components }))`, and take `page` out of `components-config.ts` and its type.
- [ ] **Step 4: Rename the prop.** `BlockPropsType` and `PagePropsType` get `block` instead of `blok`, and each component starts with `({ block: blok, ... })`. `CmsBar` isn't a registered block and keeps `blok`.
- [ ] **Step 5: Render.** `Pages.tsx` renders `<Page block={storyBlok.content} hasAssistant={hasAssistant} slug={slug} />`. `Page.tsx` renders `<StoryblokBlock block={nestedBlok as StoryblokBlockData} ... />`; the cast is needed because the generated types have no index signature. `getEditable` no longer needs its cast.
- [ ] **Step 6: Rewrite `useLiveStory`** with the same signature. In `useStoryblokEditorEvent((changed) => ...)`, do nothing when there is no `story`, when `changed.id !== story.id`, or when `changed.content` is missing. Version 8 doesn't compare the id for us here. Otherwise save `{ ...story, ...changed, content: pickLanguage(changed.content, language) }`, tied to the original story as now.
- [ ] **Step 7:** Run `npm run lint`, `npx tsc --noEmit` and `npm run test:e2e`. Expected: all pass.
- [ ] **Step 8:** Delete `.next` and run `npm run build` without `NEXT_PUBLIC_STORYBLOK_TOKEN`. Expected: it passes. Then check that `grep -rl createApiClient .next/static` finds nothing.
- [ ] **Step 9:** Commit `refactor: move to version 8 of the storyblok sdk`.

### Task 4: Documentation and checks with real content

**Files:** modify `CLAUDE.md`.

- [ ] **Step 1: Update `CLAUDE.md`:** the Architecture steps (`StoryblokBlock`, `Page` rendered directly, why `useLiveStory` exists), the paragraph on `src/services/storyblok.ts` (call `getStoryblokClient()`, keep `cache: false`), "Adding a block" (`block` prop), and `STORYBLOK_API_URL` (no `/v2`).
- [ ] **Step 2:** With the real token, build and start the site on port 3111. Check `/`, `/sv`, `/tl`, an unknown address (404) and `/sitemap.xml` against the live site, then run axe and Lighthouse as `CLAUDE.md` describes.
- [ ] **Step 3:** Commit, then open the PR with `Version: none`.
- [ ] **Step 4 (the owner):** Open the PR's preview deployment in Storyblok's Visual Editor. Type in the hero title and see it change, click a block and see its fields open, and repeat on the Swedish page.
- [ ] **Step 5 (the owner):** Right after merging, publish a small text change and check that `/`, `/sv` and `/tl` show it.

**Going back:** revert the PR. Nothing changes in Storyblok, so the old version works again at once.
