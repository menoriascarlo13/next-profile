# Storyblok Block Types Implementation Plan

> **For agentic workers:** Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Generate types from the Storyblok blocks and remove every handwritten `any` from `src`.

**Architecture:** A read-only script fetches the block definitions and lets the Storyblok CLI turn them into types
offline. The blocks and shared helpers use those types.

**Tech Stack:** Storyblok CLI 4.35.1, TypeScript 5.1.6, Playwright.

**Spec:** docs/superpowers/specs/2026-12-24-storyblok-types-design.md

## Global Constraints

- No visible change to the site, and no writes to Storyblok.
- The token is never printed, committed or passed to the CLI.
- `any` only in the generated files.

## Review Focus

- A missing token or a failing API: a clear message, and the existing types stay as they are.
- Empty fields (`empty.json`, `blank-items.json`): still render nothing. Covered by the block specs.
- An unknown `animation` name: still shows the image. Covered by `animations.spec.ts`.
- A page that isn't in Storyblok: still a 404, and an outage still throws. Covered by `pages.spec.ts`.

### Task 1: Type generation

**Files:** create `scripts/storyblok-types/index.mjs`, `src/types/storyblok/*.d.ts`, `e2e/setup/storyblok-types.spec.ts`;
modify `scripts/storyblok-setup/api.mjs`, `package.json`, `.eslintrc.json`, `.prettierignore`.

- [x] Spec: against the fake Management API the script only sends GET requests, writes the types, and never prints the token
- [x] Spec: without a token, or when the API fails, it exits with an error and leaves the old files
- [x] Write the script and see the specs pass
- [x] Generate the types from the real space

### Task 2: Delete the starter code

- [x] Delete the unreached files, `_static`, `middleware.ts`, `api/hello.ts` and the icon font
- [x] Repeat the search until nothing is unreached, then remove unused exports and types
- [x] `npx tsc --noEmit` passes

### Task 3: Replace `any`

**Produces:** `BlockPropsType<T>`, `SectionBlokType`, `StoryType` in `src/types/Blok.ts`; `getEditable(blok)` in `src/tools/`.

- [x] Turn on `@typescript-eslint/no-explicit-any` and see it fail
- [x] Type the blocks, page, menu, sections, helpers, drawings, `Seo` and page data
- [x] Check that a misspelled field and an unknown block name fail `tsc`
- [x] Lint and `tsc` pass

### Task 4: Docs and checks

- [x] Update `CLAUDE.md`
- [x] `npm run lint`, `npx tsc --noEmit`, `npm run test:e2e`
