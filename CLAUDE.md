# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

A personal profile/portfolio site: Next.js 15.5 **Pages Router** (not App Router), React 18, TypeScript, Tailwind 3. All page content comes from Storyblok (headless CMS).

## Commands

```bash
npm install            # Node 24
npm run dev            # http://localhost:3000
npm run build
npm run lint
npx tsc --noEmit       # needs next-env.d.ts, which dev/build generates
npm run prettier:fix   # or prettier:check
```

- `engines.node` in `package.json` also sets the Node version Vercel builds with, overriding its project settings.
- Don't install with `--legacy-peer-deps`: it skips `@typescript-eslint/eslint-plugin` and ESLint fails to load.
- `eslint-config-next` stays at 13.4.6 on purpose: version 15 needs a `react-hooks` plugin version that conflicts with the Airbnb config.
- There is no test framework or test script.

`NEXT_PUBLIC_STORYBLOK_TOKEN` must be set (e.g. in `.env.local`) for any content to load. `NEXT_PUBLIC_SITE_URL` (the public address, e.g. `https://example.com`) is optional; canonical and `og:url` tags are only added when it is set. The build succeeds without the Storyblok token, because no pages are prerendered (`paths: []`, `fallback: 'blocking'`), so a passing build does not show that pages render.

## Architecture

Every URL is served by `src/pages/[[...slug]].tsx`. There are no per-page route files; new pages are created in Storyblok.

1. `getStaticProps` calls `src/page/pageSettings.ts`, which calls `src/custom-data/storyblokData.ts`.
2. `storyblokData` turns the slug into a Storyblok story path (`/` becomes `home`) and fetches it: `draft` in development, `published` in production.
3. `src/page/Pages.tsx` renders the story through `useStoryblokState` (live editing in the Storyblok editor) and `<StoryblokComponent>`.
4. The root blok is `page` (`src/components/Page/Page.tsx`), which renders each blok in `body`.
5. Blok names resolve to React components through the map in `src/configs/components-config.ts`.

Note the similar names: `src/page/` holds the shared page component and data loading, `src/pages/` holds Next.js routes.

### Adding a block

Create the component in `src/blocks/`, taking a `blok` prop and spreading `{...storyblokEditable(blok)}` on its root element, then register it in `components-config.ts`. The key must match the component's technical name in Storyblok, and the `blok` fields are defined there, not in this repo.

`src/blocks/` is for CMS sections and `src/components/` for reusable UI, though `hero`, `headline` and `page` are registered bloks that live in `src/components/`.

### Caching

Pages have no `revalidate` interval, so in production they stay cached until on-demand revalidation. `src/pages/api/storyblok-revalidate.ts` only revalidates `/`; edits to other pages don't appear until it is extended or the site is redeployed.

### Inactive code

Much of the repo is left over from an earlier starter/e-commerce project. Check that something is imported before treating it as a pattern to follow:

- `Hero5050`, `HeroSingle`, `TextImage5050` and `Stylesheet` are commented out in `components-config.ts`; `Header` isn't rendered.
- `src/middleware.ts` runs but its body is entirely commented out. `src/pages/_static/` is an unused variant of the main route that was its rewrite target.
- Product, cart, category and checkout types, constants and helpers are unused by the live site.

## Conventions

- **Images:** use `@/components/Image/Image`, not `next/image`. It defaults to `fill`, so the parent needs `relative` positioning and a size. Its custom loader means remote domains need no `next.config.js` entry.
- **Styling:** Tailwind classes, with optional CSS modules per component. Global element styles and the `.button` variants (`primary`, `secondary`, `tertiary`, `checkout`) are in `src/styles/custom-*.css`. `section` is globally `position: relative`.
- **Logging:** use `Consoler({ type, message, err })` from `@/services/consoler`.
- **ESLint (Airbnb-based)** requires alphabetically sorted object keys, destructured keys, JSX props, interface keys and imports, plus arrow-function components.
- **Imports:** `@/*` maps to `src/*`.

## Commits

Conventional Commits, enforced by commitlint. Pre-commit runs ESLint and Prettier on staged files through lint-staged. Both need `node_modules`, so run `npm install` in a new checkout or worktree before committing.

A plain `git commit` in a terminal opens a commitizen prompt; `git commit -m "..."` skips it. Hook files in `.husky/` must stay executable, or Git silently ignores them.
