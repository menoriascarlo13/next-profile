# Accessibility Checker Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans
> to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Storyblok's A11y tab can check this site, with animations off in the editor and each finding linked to a block.

**Architecture:** `isInEditor()` decides whether the page is in the Visual Editor. Three places use it, all in the
browser after hydration: a new hook that loads the checker, `usePlayOnView`, and `useLiveStory`.

**Tech Stack:** `@storyblok/accessibility-checker` 0.2.1, Next.js 15.5 Pages Router, React 18, Playwright.

**Spec:** docs/superpowers/specs/2026-12-25-accessibility-checker-design.md

## Global Constraints

- Pin `@storyblok/accessibility-checker` to exactly `0.2.1`. Never install with `--legacy-peer-deps`.
- Nothing changes for visitors: same server HTML, and they never download the checker.
- Never read `window` while rendering, only in effects.
- No writes to Storyblok.
- Stop `npm run dev` before the e2e tests, since they replace `.next`.

## Review Focus

- A visitor, or a frame on another site without the editor's parameters: no checker, animations as usual (tasks 1, 2).
- React strict mode or closing the page while the package loads: `enable()` must not run after cleanup (task 1).
- The checker's file fails to load: the page still works and the error is logged (task 1).
- Typing after the block data was added: the typed text stays, in Swedish too (task 3).
- Blocks inside blocks, and drafts that already have `_editable`: nested ones get it, existing values stay (task 3).

### Task 1: The checker

**Files:** create `src/tools/isInEditor.ts`, `src/hooks/useAccessibilityChecker.ts`, `e2e/support/editor.ts`,
`e2e/accessibility-checker.spec.ts`; modify `src/page/Pages.tsx`, `package.json`, `package-lock.json`.

**Produces:**

- `isInEditor(): boolean`, for effects only
- `useAccessibilityChecker(): void`
- `openVisualEditor(page: Page, path: string): Promise<{ check: () => Promise<AccessibilityCheckResult>; site: Frame }>`

- [ ] **Step 1: Write `openVisualEditor`.** The checker answers only a Storyblok origin, so the existing `openEditor` in
      `live-editing.spec.ts`, whose parent is localhost, can't be used.
  - Route `https://app.storyblok.com/**`: `/editor` returns a page with the site in an iframe and a script that keeps
    every message in `window.messages`; other paths return the `StoryblokBridge` class from `live-editing.spec.ts`.
  - Iframe address: `http://localhost:3210<path>?_storyblok=1&_storyblok_c=page&_storyblok_tk[space_id]=1`
  - Wait for a message with `action: 'accessibilityReady'`.
  - `check()` posts `{ action: 'accessibilityCheck', requestId: '1' }` to the frame, and returns `result` from the
    message with `action: 'accessibilityCheckResult'`.
  - The spec needs `test.use({ permissions: ['local-network-access'] })`. Without it Chromium blocks the frame with
    `ERR_BLOCKED_BY_LOCAL_NETWORK_ACCESS_CHECKS` (tried out while planning).
- [ ] **Step 2: Write the failing tests.** `getCheckerFiles` collects the script responses that contain
      `accessibilityPing`.

```ts
test('the Storyblok editor can check the page', async ({ page }) => {
  const files = getCheckerFiles(page);
  const { check } = await openVisualEditor(page, '/');
  const { counts, ruleTags } = await check();
  expect(counts.passed).toBeGreaterThan(0);
  expect(ruleTags).toContain('wcag22aa');
  expect(await files()).toHaveLength(1);
});

test('visitors never load the checker', async ({ page }) => {
  const files = getCheckerFiles(page);
  await page.goto('/', { waitUntil: 'networkidle' });
  expect(await files()).toHaveLength(0);
});
```

Two more: `a frame without the editor's parameters never loads the checker` (same assertion, in a plain iframe), and
`the page works when the checker can't load` (abort the file that contains `accessibilityPing`, expect the `h1`
visible and no page error; set `expectErrorPage`, since the failed file is logged).

- [ ] **Step 3: Run** `npm run test:e2e -- e2e/accessibility-checker.spec.ts`. Expected: the first test times out waiting
      for `accessibilityReady`.
- [ ] **Step 4: Install:** `npm install --save-exact @storyblok/accessibility-checker@0.2.1`
- [ ] **Step 5: Implement `isInEditor`:** `window.parent !== window`, and all of `_storyblok`, `_storyblok_c` and
      `_storyblok_tk[space_id]` in the address.
- [ ] **Step 6: Implement `useAccessibilityChecker`:** one effect with `[]`. Outside the editor it does nothing. Inside,
      `import()` the package, then `createAccessibilityChecker().enable()` with no options unless already cleaned up. The
      cleanup calls `disable()`. A failed import goes to `Consoler` with `type: 'error'`. Call it in `Pages.tsx` after
      `useLiveStory`.
- [ ] **Step 7: Run** the spec again. Expected: PASS on desktop and mobile. `npm run lint` and `npx tsc --noEmit` pass.
- [ ] **Step 8: Commit:** `feat: check accessibility in the Storyblok editor`

### Task 2: Animations off in the editor

**Files:** modify `src/hooks/usePlayOnView.ts`, `src/styles/animations.css`, `e2e/accessibility-checker.spec.ts`.

**Consumes:** `isInEditor()`, `openVisualEditor()`.

- [ ] **Step 1: Write the failing test:** `nothing waits to enter in the Storyblok editor`. After `openVisualEditor`,
      without scrolling: `site.locator('.hold, .wait, .enter, .play')` has count 0, and within 1 second every
      `main [data-enter]` has a computed `opacity` of `1`. The limit is 1 second because the hidden start ends by itself
      after 3.
- [ ] **Step 2: Run it.** Expected: FAIL, there are `.hold` elements.
- [ ] **Step 3: Implement.** At the start of the layout effect in `usePlayOnView`, when `isInEditor()`, set
      `root.dataset.still = ''` and return before any observer or listener. In `animations.css`, directly after the
      `[data-enter]:not(.enter)` rule and in the same media query, add `[data-still] [data-enter] { animation: none; }`.
      The order matters: both selectors weigh the same.
- [ ] **Step 4: Run** this spec and `e2e/animations.spec.ts`. Expected: PASS, so visitors keep the animations.
- [ ] **Step 5: Commit:** `feat: turn off entrance animations in the Storyblok editor`

### Task 3: Link findings to blocks

**Files:** create `src/tools/addEditable.ts`; modify `src/hooks/useLiveStory.ts`, `e2e/accessibility-checker.spec.ts`.

**Consumes:** `isInEditor()`, `openVisualEditor()`.
**Produces:** `addEditable<Content>(content: Content, ids: { spaceId: string; storyId: number }): Content`

- [ ] **Step 1: Write the failing tests.**
  - `a finding names its block`: the findings of a check include one with `blockUid: 'hero'` and
    `componentName: 'hero'`, and the `color` category has a finding from the last block of `home.json`, below the screen.
  - `blocks inside blocks can be found too`: `[data-blok-c]` exists for a `service` item in `home.json`.
  - `the server HTML has no editor data`: the HTML of `/` doesn't contain `data-blok-c`.
- [ ] **Step 2: Run them.** Expected: the first two FAIL, the third passes already.
- [ ] **Step 3: Implement `addEditable`:** copy the content, and give every object with a `_uid` and `component`, at any
      depth, this `_editable` unless it has one. `storyblokEditable` reads exactly this format:

```ts
`<!--#storyblok#${JSON.stringify({ name: component, space: spaceId, uid: _uid, id: String(storyId) })}-->`;
```

- [ ] **Step 4: Use it in `useLiveStory`:** in the effect, when `isInEditor()`, set `edit` to the story with this content
      before registering the bridge. Do the same to the content of each change. `spaceId` is `_storyblok_tk[space_id]`
      from the address.
- [ ] **Step 5: Add the test** `typed text stays, and keeps its block`: send an `input` event as in
      `live-editing.spec.ts` through `/` and `/sv/home`; the new title shows, and the hero still has `data-blok-c`.
      `CmsBar` must not list `_editable` as a field.
- [ ] **Step 6: Run** this spec and `e2e/live-editing.spec.ts`. Expected: PASS.
- [ ] **Step 7: Commit:** `feat: link accessibility findings to their blocks`

### Task 4: Docs and checks

**Files:** modify `CLAUDE.md`.

- [ ] Add a short "Accessibility checker" part under Architecture: where it runs, that animations are off in the editor,
      that `addEditable` adds the block data, and that a check on the live site doesn't see saved drafts
- [ ] `npm run lint`, `npx tsc --noEmit`, `npm run test:e2e`, `npm audit --omit=dev` (no new high or critical)
- [ ] First Load JS from `npm run build`, before and after: at most 1 kB more
- [ ] axe and Lighthouse on the production build, as in `CLAUDE.md`
- [ ] Commit: `docs: describe the accessibility checker`
- [ ] With the owner: open a story in Storyblok on a deployed preview and press "Check story". This is the only way to
      confirm the plan has the A11y tab
