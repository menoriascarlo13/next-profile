# Languages Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The homepage in English (`/`), Swedish (`/sv`) and Tagalog (`/tl`), from one Storyblok page.

**Architecture:** Next.js's own `i18n` setting handles addresses and `<html lang>`. `getStaticProps` asks Storyblok for the locale's version of the story. Text that lives in the code moves to one typed file per language, read through `useTexts()`. A script marks fields as translatable and fills in the reviewed translations.

**Tech Stack:** Next.js 15.5 Pages Router, React 18, TypeScript 5.1, Tailwind 3, `@storyblok/react` 2, Playwright. No new packages.

**Spec:** `docs/superpowers/specs/2026-12-25-languages-design.md`

## Global Constraints

- `locales: ['en', 'sv', 'tl']`, `defaultLocale: 'en'`, `localeDetection: false`. English addresses don't change.
- Only `home` is translated. Other pages: 404 under `/sv` and `/tl`, no `hreflang`, one sitemap entry.
- Images, links, drawings, `card` fields, `hero.name` and `tool.title` are never translated.
- Anchors (`#work`) are the same in every language. Never log chat questions.
- "First Load JS" grows by less than 5 kB. The baseline is measured in Task 2, Step 1.
- Steps marked **[OK first]** change something outside the repository. Ask Carlo right before each one.
- `CLAUDE.md` rules apply: sorted keys and props, no `any` in `src`, WCAG 2.2 AA, `useRouter` from `next/router`.
- Stop `npm run dev` before `npm run test:e2e`. Commits use Conventional Commits.

## Review Focus

1. Storyblok's editor opens `/sv/home`, not `/sv`: it shows the Swedish homepage, with `/sv` as canonical (Task 2, 5).
2. A translation that is an empty string shows the English text, not a gap (Task 2).
3. The certificate filter still works when "All" is shown as "Alla" (Task 3).
4. The longest menu labels at exactly 768px: one line, no sideways scrolling (Task 4).
5. Storyblok is down while `/sv` is built: a 500, never an English or empty page saved as Swedish (Task 2).

## Files

| File                                                                     | Responsibility                                     |
| ------------------------------------------------------------------------ | -------------------------------------------------- |
| `src/configs/languages.ts` (new)                                         | Languages, translated pages, address helper        |
| `src/configs/texts/{en,sv,tl,index}.ts` (new)                            | Text in the code, per language                     |
| `src/hooks/useLanguage.ts`, `src/hooks/useTexts.ts` (new)                | Current language and its text                      |
| `src/components/LanguageSwitcher/LanguageSwitcher.tsx` (new)             | The links to the other languages                   |
| `scripts/storyblok-translate/{index,plan,translations,review}.mjs` (new) | Fields and translations in Storyblok, review pages |
| `e2e/languages.spec.ts`, `e2e/setup/storyblok-translate.spec.ts` (new)   | Tests                                              |

---

### Task 1: Check the Storyblok space (gate)

**Files:** Modify: the spec, with a "What the check showed" section.

**Produces:** the answers that Task 2's fake server and Task 7's script copy: the key a translation is stored under (expected `<field>__i18n__<code>`), the schema flag (expected `translatable: true`), `full_slug` for a Swedish request (expected `sv/home`), and what an untranslated and an emptied field return.

- [ ] **Step 1 [OK first]:** Carlo adds Swedish (`sv`) and Tagalog (`tl`) in Storyblok, Settings → Internationalization. If the second is refused, stop and ask Carlo.
- [ ] **Step 2 [OK first]:** Through the Management API, create a temporary block `language-check` with one translatable and one normal text field, and an unpublished page `language-check` that uses it.
- [ ] **Step 3:** Translate the field to Swedish only. Read the page with `version=draft` and `language=sv`, `language=tl` and none; then empty the Swedish text and read it again. Never print the tokens.
- [ ] **Step 4:** Delete the temporary page and block, both named in the approval for Step 2. Confirm that `home` is unchanged.
- [ ] **Step 5:** Write the answers in the spec. If an answer differs from the expected value above, update Tasks 2 and 7 first. Commit: `docs: record how storyblok returns translations`.

### Task 2: Addresses and content per language

**Files:**

- Create: `src/configs/languages.ts`, `src/hooks/useLanguage.ts`, `e2e/languages.spec.ts`
- Modify: `next.config.js`, `src/pages/_document.tsx`, `src/pages/[[...slug]].tsx`, `src/page/pageSettings.ts`, `src/custom-data/storyblokData.ts`, `src/types/Storyblok.ts`, `src/components/CmsBar/CmsBar.tsx`, `src/assistant/getStoryText.ts`, `src/pages/api/storyblok-revalidate.ts`, `e2e/support/storyblok-server.js`, `e2e/content/home.json`

**Interfaces — Produces:**

```ts
// languages.ts
export type LanguageType = 'en' | 'sv' | 'tl';
export const DEFAULT_LANGUAGE: LanguageType; // 'en'
export const LANGUAGES: { code: LanguageType; name: string; ogLocale: string }[]; // English en_US, Svenska sv_SE, Tagalog tl_PH
export const isLanguage: (value: unknown) => value is LanguageType;
export const isTranslated: (slug: string) => boolean; // true only for HOME_PAGE
export const getPath: (slug: string, language: LanguageType) => string; // ('home','en') '/', ('home','sv') '/sv', ('a/b','en') '/a/b'
// useLanguage.ts
const useLanguage: () => LanguageType; // from useRouter().locale, DEFAULT_LANGUAGE when unknown
// storyblokData and pageSettings take { language, query }
```

- [ ] **Step 1:** Run `npm run build` and write the "First Load JS" of `/[[...slug]]` in this plan.
- [ ] **Step 2:** Make the fake server support `language`: for each `<field>__i18n__<code>` key use a non-empty value as the field, drop all such keys, and prefix `full_slug` with `<code>/`. An unknown language returns 400.
- [ ] **Step 3:** In `home.json`, add `sv` and `tl` texts written as `<English> (sv)` and `<English> (tl)` for every translated field in the spec's table. Exceptions: `services.title` has none, and `projects.title__i18n__sv` is `''`.
- [ ] **Step 4:** Write the failing tests in `languages.spec.ts`:

```ts
[
  { code: 'en', path: '/', title: 'Hero title' },
  { code: 'sv', path: '/sv', title: 'Hero title (sv)' },
  { code: 'sv', path: '/sv/home', title: 'Hero title (sv)' },
  { code: 'tl', path: '/tl', title: 'Hero title (tl)' }
].forEach(({ code, path, title }) => {
  test(`${path} shows the page in its language`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('html')).toHaveAttribute('lang', code);
    await expect(page.getByRole('heading', { exact: true, level: 1, name: title })).toBeVisible();
  });
});
// 'missing and empty translations show the English text': /sv has headings 'Services title' and 'Projects title'
// 'a Swedish browser stays on the English page': test.use({ locale: 'sv-SE' }), goto('/') ends at path '/' with lang 'en'
// 'other pages exist in English only': GET /sv/work/project and /tl/nope are 404, /work/project is 200
// 'an outage is a 500 in every language': GET /sv/outage is 500
// 'the CMS bars list no translation keys': on /sv after "Show the CMS blocks" (Task 3 translates the button), body text has no '__i18n__'
```

- [ ] **Step 5:** Run `npm run test:e2e -- e2e/languages.spec.ts`. Expected: FAIL, `/sv` is a 404.
- [ ] **Step 6:** Implement. `next.config.js` gets the `i18n` values above and `_document.tsx` loses `lang`. `storyblokData` adds `language` to the request only when it isn't English. `getStaticProps` loads the story first and returns `notFound` with `revalidate: 60` for a page that exists but isn't translated, so an outage stays a 500. `CmsBar` and `getStoryText` skip keys containing `__i18n__`. The revalidate route refreshes `getPath(HOME_PAGE, code)` for all languages with `Promise.all`; its missing secret is out of scope.
- [ ] **Step 7:** Run the full `npm run test:e2e`, `npm run lint` and `npx tsc --noEmit`. Expected: PASS, existing tests unchanged.
- [ ] **Step 8:** Commit: `feat: serve the homepage in Swedish and Tagalog`.

### Task 3: Text in the code

**Files:**

- Create: `src/configs/texts/en.ts`, `sv.ts`, `tl.ts`, `index.ts`, `src/hooks/useTexts.ts`
- Modify: `src/configs/menu.ts`, `src/configs/const.ts`, `src/tools/getHeadTitleResolver.ts`, `src/page/Pages.tsx`, `src/components/Seo/Seo.tsx`, `Page`, `SiteHeader`, `MenuDrawer`, `CmsBar`, `CmsToggle`, `CertificateControls`, `ErrorMessage`, `Illustration`, `Hero`, `src/blocks/Certificates.tsx`, `src/blocks/Assistant.tsx`, `src/pages/404.tsx`, `src/pages/500.tsx`
- Test: `e2e/languages.spec.ts`

**Interfaces:**

- Consumes: `LanguageType`, `useLanguage()`
- Produces: `TextsType = typeof en` with text widened to `string`; `TEXTS: Record<LanguageType, TextsType>` from `texts/index.ts`; `useTexts(): TextsType`. Groups: `assistant`, `certificates`, `cms`, `drawings`, `errors`, `menu`, `photoAlt`, `seo`. `getMenuItem(blok, texts.menu.links)` takes its label from there, by block name.

- [ ] **Step 1:** Write failing tests, using these fixed texts:

|                 | sv                                                       | tl                                                                      |
| --------------- | -------------------------------------------------------- | ----------------------------------------------------------------------- |
| Menu links      | Tjänster, Projekt, Kompetens, Fråga, Certifikat, Kontakt | Mga serbisyo, Mga gawa, Mga kasanayan, Magtanong, Mga sertipiko, Kontak |
| Menu / Close    | Meny / Stäng                                             | Menu / Isara                                                            |
| All / Show more | Alla / Visa fler                                         | Lahat / Magpakita pa                                                    |
| 404 heading     | 404 - Sidan hittades inte                                | 404 - Hindi nahanap ang pahina                                          |

```ts
// per language: the menu links have exactly these texts and the hrefs #services #work #skills #ask #certificates #contact
// per language: choosing React (select on phones, button on desktop) shows only React certificates; "Alla 11" shows all again
// 'the 404 page is translated': /sv/nope has the heading above, and its link goes to /sv
// 'no English is left in the code': on /sv collect every aria-label, title, placeholder and button text in <body>;
//   none equals a string value of TEXTS.en that differs from TEXTS.sv
// 'a drawing has a translated label': /sv, the 'shopify-themes' drawing is named TEXTS.sv.drawings['shopify-themes']
// 'the page title and description are translated': equal TEXTS.sv.seo.title and TEXTS.sv.seo.description
```

- [ ] **Step 2:** Run them. Expected: FAIL, the menu shows `Services`.
- [ ] **Step 3:** Move the current English strings into `en.ts` word for word and draft `sv.ts` and `tl.ts`. Text with values is a function, e.g. `showMore: (shown: number, total: number) => string`. `BRAND_NAME` and `SITE_NAME` stay in the configs.
- [ ] **Step 4:** Use them everywhere. `ALL_FILTER` stays the state value and only its shown label comes from the texts, including in the live announcement. `Illustration` and `Hero` use `drawings[animation]` and `photoAlt` only when the language isn't English, else `image.alt` as now. `drawings` is keyed by the `animation` names, so a new drawing without a label fails the type check.
- [ ] **Step 5:** Run the full tests, lint and type check. Expected: PASS, and the English tests are unchanged.
- [ ] **Step 6:** Commit: `feat: translate the menu, controls and messages`.

### Task 4: Language switcher

**Files:**

- Create: `src/components/LanguageSwitcher/LanguageSwitcher.tsx`
- Modify: `SiteHeader.tsx`, `MenuDrawer.tsx`, `Page.tsx`, `Pages.tsx`, `src/styles/custom-components.css`; only if Step 4 needs it `src/configs/menu.ts`
- Test: `e2e/languages.spec.ts`, `e2e/menu.spec.ts`, `e2e/accessibility.spec.ts`

**Interfaces:**

- Consumes: `LANGUAGES`, `getPath`, `isTranslated`, `useLanguage`, `useTexts`
- Produces: `<LanguageSwitcher isShort?: boolean slug: string />`, a `<nav>` named by `texts.menu.language` ("Language", "Språk", "Wika"). `Pages` passes `slug` (from `parseSlug`) to `Page`, which passes it to `SiteHeader`.

- [ ] **Step 1:** Write failing tests:

```ts
// 'the switcher goes to the same page in each language': links have href '/', '/sv', '/tl', hreflang and lang equal to the
//   code, and only the current one has aria-current='true'; clicking Svenska gives URL path '/sv' and lang 'sv'
// 'it works by keyboard': focus the Tagalog link, press Enter, lang becomes 'tl'
// 'its links are at least 44px high', in the bar and in the drawer
// 'short links have a full name': desktop accessible names are 'EN, English', 'SV, Svenska', 'TL, Tagalog'
// 'an English-only page links to the translated homepages': /work/project has hrefs '/work/project', '/sv', '/tl'
// for each language at 320, 768, 1024 and 1280px: scrollWidth <= width, and all links in .menu-bar share one top position
// axe: add '/sv' and '/tl' to the list in accessibility.spec.ts, and run the open drawer check on '/sv' too
```

In `menu.spec.ts`, `/empty` now expects the menu button on phones with the switcher in the drawer, and no `Main` nav.

- [ ] **Step 2:** Run them. Expected: FAIL, no `Language` navigation.
- [ ] **Step 3:** Implement as sketched in the spec: codes at the end of the bar on wide screens, full names between the links and the contact buttons in the drawer. Plain `<a>`, so the page loads fresh. Mango line under the current one, reusing `menu-line`. The drawer's Tab loop and entrance delay include it.
- [ ] **Step 4:** If the 768px test fails in any language, raise `WIDE_SCREEN` to 1024px and change the matching `md:` classes in `SiteHeader` to `lg:`, then update the widths in the menu tests that depend on it. Don't shrink text or targets.
- [ ] **Step 5:** Run the full tests, lint and type check. Expected: PASS. Look at `/`, `/sv` and `/tl` at 390, 768 and 1440px.
- [ ] **Step 6:** Commit: `feat: add a language switcher to the menu`.

### Task 5: Search engines

**Files:** Modify: `src/components/Seo/Seo.tsx`, `src/page/Pages.tsx`, `src/custom-data/sitemapData.ts`, `src/pages/sitemap.xml.ts`. Test: `e2e/languages.spec.ts`, `e2e/seo-files.spec.ts`.

**Interfaces:** `Seo` gains `language: LanguageType` and `slug: string`, and no longer reads `full_slug`. `sitemapData()` returns `{ alternates: { language: string; path: string }[]; lastModified?: string; path: string }[]`, with `alternates` empty for an English-only page.

- [ ] **Step 1:** Write failing tests:

```ts
// '/sv' and '/sv/home': canonical and og:url 'https://example.test/sv', og:locale 'sv_SE'
// '/', '/sv' and '/tl' all have the same alternates: en https://example.test/, sv https://example.test/sv,
//   tl https://example.test/tl, x-default https://example.test/
// '/work/project' has no link[rel="alternate"][hreflang]
// sitemap: <loc> for /, /sv and /tl, each with four xhtml:link entries; /work/project once, /sv/work/project never
```

The existing home sitemap test keeps `loc` and `lastmod` and allows the alternates between them and `</url>`.

- [ ] **Step 2:** Run them. Expected: FAIL.
- [ ] **Step 3:** Implement. The `urlset` gets `xmlns:xhtml="http://www.w3.org/1999/xhtml"`. Each alternate tag in `Seo` has its own `key`. Nothing absolute is written without `SITE_URL`.
- [ ] **Step 4:** Run the full tests, lint and type check. Expected: PASS.
- [ ] **Step 5:** Commit: `feat: tell search engines about the languages`.

### Task 6: AI chat

**Files:** Modify: `src/blocks/Assistant.tsx`, `src/pages/api/assistant.ts`, `src/assistant/askClaude.ts`. Test: `e2e/blocks/assistant.spec.ts`.

**Interfaces:** the request body is `{ language?: LanguageType; question: string }`. `askClaude({ apiKey, language, pageText, question })`. The refusal text is `TEXTS[language].assistant.noAnswer`.

- [ ] **Step 1:** Write failing tests:

```ts
// 'Sources' with language 'sv': the answer contains 'Hero title (sv)', 'Services title' and 'Answer in Swedish'
// without a language it contains 'Hero title' without '(sv)', and 'Answer in English'
// language 'de', 5 and null each give 400; 'Refuse' with 'tl' gives TEXTS.tl.assistant.noAnswer
// on /sv, a question typed in the page posts language 'sv' (read it with page.waitForRequest)
```

- [ ] **Step 2:** Run them. Expected: FAIL.
- [ ] **Step 3:** Implement. Validate with `isLanguage` before the rate limit, as with an invalid question. Add one instruction: `Answer in Swedish, whatever language the question is in.`, with the language's English name. The facts stay English.
- [ ] **Step 4:** Run the full tests, lint and type check. Expected: PASS.
- [ ] **Step 5:** Run `/security-review`, since an API route changed. Commit: `feat: answer chat questions in the language of the page`.

### Task 7: Translation script

**Files:**

- Create: `scripts/storyblok-translate/index.mjs`, `plan.mjs`, `translations.mjs`, `review.mjs`, `e2e/setup/storyblok-translate.spec.ts`
- Create: `scripts/storyblok-setup/draft.mjs`, with the backup and own-draft check moved out of the setup script unchanged
- Modify: `scripts/storyblok-setup/index.mjs`, `e2e/setup/fake-storyblok.ts` (add the missing blocks when asked), `package.json`

**Interfaces — Produces:**

```js
// translations.mjs
export const FIELDS = { hero: ['title', 'intro'], /* the spec's table */ };
export const TRANSLATIONS = { 'What I do': { sv: '…', tl: '…' } }; // by exact English text
// plan.mjs, pure
export const planFields = (components) => ({ notes, update }); // sets translatable on FIELDS, nothing else
export const planTranslations = (content) => ({ changes, content, missing, unused });
// draft.mjs
export const isOwnDraft, saveBackup, saveOwnDraft;
```

- [ ] **Step 1:** Write failing tests against the fake Management API, modelled on `storyblok-setup.spec.ts`:

```ts
// 'a preview changes nothing': writes is []
// '--apply marks the fields and saves a draft with a backup': hero.title is translatable, hero.name and card.title are not;
//   the story has title__i18n__sv; English text, images and links equal the original; never publishes
// 'a second run changes nothing'
// 'an existing translation is kept'
// 'English text without a pair, and a pair without its text, are listed', also in a preview
// 'it stops when someone else has unpublished changes', and nothing was written
// 'an error never shows the token'
```

- [ ] **Step 2:** Run `npm run test:e2e -- e2e/setup --project=desktop`. Expected: FAIL, script missing.
- [ ] **Step 3:** Implement, with the storage key and flag from Task 1. Add `"storyblok:translate"` to `package.json`. `--review` writes `storyblok-backups/review-sv.md` and `review-tl.md`: a table of the English and the translation, from `TRANSLATIONS` and the text files, with functions shown for sample values.
- [ ] **Step 4:** Run the same command. Expected: PASS, including the untouched setup script tests.
- [ ] **Step 5:** Commit: `build: add a script for translations in storyblok`.

### Task 8: Translations and their review

**Files:** Modify: `scripts/storyblok-translate/translations.mjs`, `src/configs/texts/sv.ts`, `tl.ts`.

- [ ] **Step 1:** Read the published homepage (read only) and add every English text in `FIELDS` to `TRANSLATIONS`. Write for employers: natural and direct, not word for word. Keep `service.description` within its 40 characters. Leave product names as they are.
- [ ] **Step 2:** Run the preview. Expected: no missing and no unused texts.
- [ ] **Step 3:** Run `--review` and give Carlo both files. **Wait** for the fluent readers.
- [ ] **Step 4:** Put their corrections in the files, run the full tests, and commit: `feat: add reviewed Swedish and Tagalog texts`.

### Task 9: Documentation and checks

**Files:** Modify: `CLAUDE.md`, `README.md`.

- [ ] **Step 1:** Describe the languages, text files, translated pages, script and how to add a page or text. Correct what is no longer true: the menu labels being the only text in the code, and revalidation refreshing only `/`.
- [ ] **Step 2:** Run `npm run lint`, `npx tsc --noEmit`, `npm run test:e2e` and `npm audit --omit=dev`. Compare "First Load JS" with Task 2. At 5 kB or more, pass only the current language's texts as a prop.
- [ ] **Step 3:** With the Storyblok token, run axe and Lighthouse on `/`, `/sv` and `/tl` as in `CLAUDE.md`, and go through the menu by keyboard.
- [ ] **Step 4:** Commit: `docs: describe the languages`. Open a PR titled `feat: add Swedish and Tagalog`, with `Version: minor` and the results.

### Task 10: Release

- [ ] **Step 1 [OK first]:** Run `npm run storyblok:translate -- --apply`. Then run `npm run storyblok:types` and the type check, and commit any difference.
- [ ] **Step 2:** Look at the draft with `npm run dev` in three languages at 390, 768 and 1440px. Fix what doesn't fit.
- [ ] **Step 3:** Carlo publishes the homepage in Storyblok. Check that the live English page looks the same.
- [ ] **Step 4 [OK first]:** Merge, which releases at once. Then check `/`, `/sv`, `/tl`, `/sitemap.xml` and one chat question in each language on the live site.
