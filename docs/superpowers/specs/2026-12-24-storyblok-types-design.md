# Storyblok block types: design

**Why:** every block takes `({ blok }: any)`, so a misspelled or renamed Storyblok field goes unnoticed. The e2e tests
can't notice it either, because they use sample content.

**Goal:** types generated from the blocks in Storyblok, and no `any` written by hand in `src`.

**Not a goal:** changing how the site looks or behaves, changing anything in Storyblok, or upgrading `@storyblok/react`.

## Approaches

1. **Storyblok's CLI, classic types (picked).** Official, and works with `@storyblok/react` 2 and TypeScript 5.1.
2. Handwritten types. No tool, but they drift from Storyblok unnoticed.
3. The CLI's newer `schema` types. Aimed at `@storyblok/react` 8, which would be an upgrade of its own.

Scope picked: all of `src`, with the unused starter code deleted.

## Design

- `npm run storyblok:types` reads the block definitions through the Management API and writes `src/types/storyblok/`.
  It never changes Storyblok. The CLI generates from a local copy, so it never gets the token.
- The generated files are committed, so CI and Vercel need no token. ESLint and Prettier skip them.
- Type names end in `Blok` (`HeroBlok`), because the components already use the plain names.
- `src/types/Blok.ts` holds what the blocks share: `BlockPropsType<T>`, `SectionBlokType`, `StoryType`.
- `components-config.ts` rejects a block that doesn't exist in Storyblok, or a component that takes another block.
- Every option of the `animation` field needs a drawing, checked by type.
- ESLint's `no-explicit-any` becomes an error, so `any` can't come back.
- Unused starter code goes: whatever no route, test or script reaches, plus `_static`, the empty middleware,
  `api/hello` and the icon font that `_app.tsx` loads without using.

## Limits

- The types are as fresh as the last run of the command.
- The CLI's own shared file contains some `any`.
