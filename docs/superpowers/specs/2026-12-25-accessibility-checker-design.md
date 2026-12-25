# Accessibility checker in the Storyblok editor: design

**Why:** accessibility is only checked in code, by the e2e tests and against sample content. Someone who edits the real
page can't see whether a text, image or colour causes a problem.

**Goal:** Storyblok's A11y tab works for this site. "Check story" lists violations, warnings and passes, and links each
one to its block.

**Not a goal:** any change for visitors, replacing the axe checks in `e2e/`, or loading drafts on the live site.

## Approaches

1. **A hook in `Pages.tsx` that loads the package only inside the editor (picked).** Visitors never download it.
2. Turn it on in `_app.tsx`. Simpler, but its code would load on every page for everyone.
3. A script tag from a CDN. No dependency, but it loads code from another domain, which our performance rules avoid.

Animations picked: off inside the editor. The other option was to keep them and scroll the whole page before a check.

## Design

- **Package:** `@storyblok/accessibility-checker`, pinned to exactly 0.2.1 because it is new.
- **In the editor** means: the page is in a frame, and its address has the three parameters the package itself looks for
  (`_storyblok`, `_storyblok_c`, `_storyblok_tk[space_id]`). One helper answers this for everything below.
- **Checker:** starts when the page opens in the editor and stops when it closes. axe loads on the first check.
- **Rules:** the package's defaults: WCAG 2.0 to 2.2, A and AA, plus best practices. That is stricter than the e2e tests.
- **Animations:** sections below the screen wait at `opacity: 0`, and axe skips the contrast of invisible text. In the
  editor nothing waits and drawings show their finished look. The headline and photo still play, since CSS starts them.
- **Links to blocks (added after the first proposal):** a finding finds its block through `data-blok-c`. Storyblok sends
  the data for it only with drafts, and the live site loads published content. So in the editor, the browser adds it to
  the story itself. The server HTML stays as it is.
- If the package fails to load, the page works as before and the error is logged.

## Limits

- Not confirmed: whether the space's Storyblok plan has the A11y tab. The manual and the pricing page don't say.
- A check sees what the preview shows. On the live site that is the published text plus what is being typed, not a saved
  draft. A preview on `npm run dev` shows drafts.
- axe can't find every problem. Checking by keyboard is still needed.

**Version:** minor (`feat`).
