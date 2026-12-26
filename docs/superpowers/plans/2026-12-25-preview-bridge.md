# Preview Bridge Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans
> to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Live editing runs on `@storyblok/preview-bridge` from npm instead of the script Storyblok hosts.

**Architecture:** `useLiveStory` imports the package in its effect, only when `isInEditor()` is true, and destroys the
bridge on cleanup. `bridge: false` stops the SDK from loading the hosted script.

**Tech Stack:** `@storyblok/preview-bridge` 2.13.0, `@storyblok/react` 2.4.8, Next.js 15.5 Pages Router, Playwright.

**Spec:** docs/superpowers/specs/2026-12-25-preview-bridge-design.md

## Global Constraints

- Pin `@storyblok/preview-bridge` to exactly `2.13.0`. Never install with `--legacy-peer-deps`.
- Nothing changes for visitors: same server HTML, and they never download the bridge.
- Never read `window` while rendering, only in effects.
- No writes to Storyblok.

## Review Focus

- The page closes, or its story changes, while the package loads: no bridge may start after cleanup.
- Moving to another page in the preview: the old bridge is gone, and typing works on the new page.
- `storyId` arrives as text instead of a number: saving still reloads the page.
- A visual history event has only `id` and `content`: the page shows it without errors.
- The package's file fails to load: the page still works and the error is logged.

### Task 1: Swap the bridge

**Files:** modify `e2e/support/editor.ts`, `e2e/live-editing.spec.ts`, `src/hooks/useLiveStory.ts`,
`src/services/storyblok.ts`, `package.json`, `package-lock.json`, `CLAUDE.md`.

**Produces:**

- `openVisualEditor(page, path, options?: { hasBridge?: boolean })`, still returning `{ check, site }`. By default it
  waits for the bridge's `initialized` message. `hasBridge: false` skips that wait.
- `sendToEditorBridge(site: Frame, event: object): Promise<void>` posts any event to the frame's own window, then waits
  200 ms as `sendStory` does now. `sendStory(site, story)` calls it with `{ action: 'input', story }`.

- [x] **Step 1: Install the package.** `npm install --save-exact @storyblok/preview-bridge@2.13.0`
- [x] **Step 2: Let the tests use the real bridge.** In `e2e/support/editor.ts`, remove `BRIDGE_SCRIPT` and
      `editorCallbacks`. Route only `/editor` on `https://app.storyblok.com`, and call `route.fallback()` for the rest,
      so a request for the hosted script fails the test as an external request.
- [x] **Step 3: Move `live-editing.spec.ts` to `openVisualEditor`**, with
      `test.use({ permissions: ['local-network-access'] })`. Remove its own `openEditor`. The existing tests keep their
      assertions.
- [x] **Step 4: Add the new tests to `live-editing.spec.ts`.** `BRIDGE_CODE` is `storyblok__outline`, found the way
      `getCheckerFiles` finds the checker. To see a reload, set `window.isOld = true` in the frame first; a reload
      removes it.
  - `visitors never load the bridge`: open `/`; no bridge files.
  - `a frame without the editor's parameters never loads the bridge`: the same, in a plain frame.
  - `the editor loads one bridge`: exactly one bridge file.
  - `saving and publishing reload the page`: for `change` and `published`, each with `storyId: home.id` and with
    `storyId: String(home.id)`, `isOld` becomes undefined.
  - `saving another story does not reload the page`: `storyId: home.id + 1`; `isOld` is still true after the wait.
  - `an older version from the history shows`: send `{ id, content }` only; the title is the sent one.
  - `typing works after moving to another page in the preview`: `window.next.router.push` in the frame to another
    sample page, keeping the editor's parameters. A story sent with that page's id shows, and `document.head` holds one
    bridge stylesheet.
  - `the page still works when the bridge cannot load`: with `expectErrorPage: true` and `hasBridge: false`, abort the
    bridge's file. The title shows and the console has `Unable to load the Storyblok bridge`.
- [x] **Step 5: Run them and see them fail.** `npm run test:e2e -- e2e/live-editing.spec.ts --project=desktop`.
      Expected: the editor tests fail, because the site asks for the hosted script and never sends `initialized`.
- [x] **Step 6: Swap it.** Add `bridge: false` to `storyblokInit`. In `useLiveStory`, replace `registerStoryblokBridge`
      with a dynamic import, using the closed-while-loading pattern from `useAccessibilityChecker`.
  - Create the bridge with `customParent: 'https://app.storyblok.com'`. Without it the bridge copies the page's own
    protocol, so on `http://localhost` its messages never reach the editor.
  - `input`: show the story when its id matches. `change` and `published`: `window.location.reload()` when
    `Number(storyId)` matches.
  - Cleanup calls `destroy()`. A failed import is logged with `Consoler`.
- [x] **Step 7: Run both editor specs on desktop and mobile.**
      `npm run test:e2e -- e2e/live-editing.spec.ts e2e/accessibility-checker.spec.ts`. Expected: all pass.
- [x] **Step 8: Update `CLAUDE.md`.** Under Architecture: the package, that only the editor loads it, `bridge: false`,
      and that the pinned version needs updating by hand. Under E2E: the tests run the real bridge.
- [x] **Step 9: Run every check.** `npm run lint`, `npx tsc --noEmit`, `npm run prettier:check`, `npm run test:e2e`,
      `npm audit --omit=dev`. Expected: all pass, with no new high or critical advisories. Compare "First Load JS" of
      `/[[...slug]]` with `main`: it must not grow.
- [x] **Step 10: Commit** the change, spec and plan: `refactor: load the storyblok preview bridge from npm`

### Task 2: Try it in the real editor

- [ ] Open the homepage in Storyblok's Visual Editor on a preview that runs this branch. Type in a field without saving:
      the text shows and stays. Click a block in the preview: its fields open. Nothing is saved or published.
