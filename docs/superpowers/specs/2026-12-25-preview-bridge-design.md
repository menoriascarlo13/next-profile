# Preview Bridge from npm: design

**Why:** live editing already works through Storyblok's Preview Bridge, but `@storyblok/react` 2.4.8 loads it as a script
from `app.storyblok.com`. That script can change at any time without a release here. Storyblok now documents the bridge as
a package, `@storyblok/preview-bridge`.

**Goal:** the same live editing, with a bridge whose version we choose and which has types and a cleanup method.

**Not a goal:** showing saved drafts on the live site, editing text directly in the preview, any change for visitors, or
upgrading `@storyblok/react`.

## Approaches

1. **Use the package directly in `useLiveStory` (picked).** A small change, and only the editor loads it.
2. Upgrade `@storyblok/react` to 8, whose core package includes the bridge. Six major versions for the same result.
3. Keep the hosted script. No work, but no fixed version.

## Design

- **Package:** `@storyblok/preview-bridge`, pinned to exactly 2.13.0. On 2026-12-25 its browser file was identical to the
  hosted script, so editors get the same bridge as today.
- **Hosted script off:** `bridge: false` in `src/services/storyblok.ts`, so only one bridge runs.
- **Loading:** `useLiveStory` imports the package only when `isInEditor()` is true. Visitors never download it.
- **Events:** the same three as now. `input` shows the change. `change` and `published` reload the page. Events for
  another story are ignored.
- **Editor address (added while planning):** the bridge is told to talk to `https://app.storyblok.com`, the documented
  default. Left alone, it copies the page's own protocol, so it can't reach the editor from `http://localhost`.
- **Cleanup:** `destroy()` runs when the page closes or its story or language changes. A page that closes while the
  package is still loading never starts it. This matters because a second bridge does not start while a first one exists.
- **Unchanged:** `pickLanguage`, `addEditable`, and `isInEditor`, which can answer straight away. The bridge's own
  `isInEditor()` works only after a reply from the editor.
- If the package fails to load, the page works as before and the error is logged.

## Tests

The tests now replace the hosted script with a fake. They will run the real package instead, and send it messages the way
the editor does. The frame in `live-editing.spec.ts` gets all three editor parameters, as in Storyblok. New checks:

- visitors, and frames without the editor's parameters, never load the bridge
- nothing is requested from `app.storyblok.com` for it
- saving and publishing reload the page, but not for another story
- the page still works when the package can't load

Then `CLAUDE.md` gets the new behaviour, and the change is tried once in the real Storyblok editor.

## Limits

- Bridge updates no longer arrive by themselves. Update the package when Storyblok changes its editor.
- The licence is FSL-1.1-MIT, not plain MIT. It only rules out products that compete with Storyblok's, which this site is
  not.
- On the live site, saving still reloads to the published text.

**Version:** none (`refactor`), since visitors and editors see no difference.
