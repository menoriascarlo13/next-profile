# E2E tests design

**Status:** approach and design approved in chat on 2026-12-24.

## Intent

Changing a section or adding functionality should not silently break the rest of the site. Find out before merging. Today there are no tests, no PR checks, and `npm run build` renders no CMS pages.

## Goals

- Every registered block is tested on desktop and mobile, against the production build.
- Registering a new block without sample content and a test fails the suite.
- Page-level checks: title and meta tags, 404, Storyblok failure, browser errors, sideways scrolling at 320px, accessibility (axe).
- One local command, `npm run test:e2e`, and the same tests on every PR beside lint, type checks and the build.

## Non-goals

- Checking live Storyblok content or its schema. A field renamed in Storyblok will not be noticed.
- Screenshot comparisons, which often fail over small rendering differences.
- Fixing existing site bugs. They get their own PR.

## Anti-goals

- Failures caused by content edits, the network or timing.
- Needing the real Storyblok token.

## Approaches

| Option                     | Trade-off                                                                                           |
| -------------------------- | --------------------------------------------------------------------------------------------------- |
| **A. Fixed content**       | Repeatable, no token, covers empty fields and outages. Misses Storyblok schema changes. **Picked.** |
| B. Live Storyblok          | Tests the real page, but content edits can fail unrelated PRs and CI needs the token.               |
| C. A plus daily live check | Covers both, with another workflow to maintain. Can be added later without changing A.              |

## Design

- **Playwright**, Chromium only, with a desktop and a mobile project.
- **Test content:** a small local server answers `/v2/cdn/stories/<slug>` from JSON files. Pages are fetched on the server, so mocking in the browser would not work.
- **Site change:** `storyblokInit` gets an optional `endpoint` from `STORYBLOK_API_URL`. Unset in production, where behaviour stays the same.
- **Isolation:** any browser request that leaves localhost fails the test.

## Known problems the tests will meet

- **Contrast:** the Showcase and certificate descriptions are too faint. Those exact findings are allowed; anything else fails.
- **Certificates, extra click:** "load more" stays after the last certificate when the total equals the current limit.
- **Missing fields:** Certificates and Contact read their lists, and Contact also reads each social's `icon` and each button's `url`, without a fallback. A missing one breaks the page.
- **Certificates, step size:** `useDesktop` only updates on the window `load` event, so the step can be 2 or 4 on desktop depending on timing. Tests must accept both.

The Certificates and Contact bugs are recorded as expected failures, which start failing the suite once fixed, as a reminder to remove the marker.
