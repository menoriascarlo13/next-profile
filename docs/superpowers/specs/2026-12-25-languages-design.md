# English, Swedish and Tagalog: design

**Why:** Carlo wants the site to reach employers, in English, Tagalog and Swedish. The site is English only.

**Goals**

- An employer can read the whole homepage in their own language, at an address that can be shared and found in search.
- One homepage in Storyblok. Images, links, certificates and the order of the sections are changed once.
- Every translation is read by a fluent speaker before visitors see it.

**Not goals:** different content per country, redirects by browser language or location, a fourth language, translated
addresses (`/sv/tjanster`), the secret that `storyblok-revalidate.ts` still lacks.

**A failure even if it works:** awkward or half-translated pages, a slower page, or an English site that changed.

## Approaches

1. **One shared page (picked by Carlo).** Every text field gets a Swedish and a Tagalog version. The free plan turned out
   to hold only English and one more language, so Carlo picked this: Swedish is stored in Storyblok, and Tagalog in the
   code. Tagalog can't be edited in Storyblok, and English text that changes shows in English on `/tl` until it is
   translated again.
2. A page per language. No limit, but every change is made three times and the pages drift apart. This is the fallback,
   and Carlo decides on it, if Storyblok refuses the second language.
3. Translations in the code. Free, but they can't be edited in Storyblok.

Everything below is Claude's proposal, except where it says Carlo picked it.

## Addresses

- English stays at `/`, Swedish is `/sv` and Tagalog `/tl`. Only the homepage exists today, so
  `languages.ts` also lists the translated pages, with only `home` in it. Any other page exists in English alone: its
  `/sv` and `/tl` addresses give a 404, it has no `hreflang`, and its switcher links to the translated homepages.
- Next.js's own `i18n` setting does this: `locales: ['en', 'sv', 'tl']`, `defaultLocale: 'en'`,
  `localeDetection: false`. It also sets `<html lang>`, so the fixed `lang='en'` in `_document.tsx` goes. No new package.
- `src/configs/languages.ts` holds the languages: code, name (`English`, `Svenska`, `Tagalog`) and the `og:locale` value
  (`en_US`, `sv_SE`, `tl_PH`).

## Content from Storyblok

- `getStaticProps` gets the locale and passes it to `storyblokData`, which loads the story in that language. A text
  without a translation shows in English.
- **Swedish:** `language=sv`, together with the English story. A translation that was emptied comes back as an empty text,
  so those are filled from the English block with the same `_uid`.
- **Tagalog:** the English story, with each translated field looked up by its exact English text in
  `src/translations/tl.json`. This happens on the server, so the file is never sent to the browser.
- `src/translations/fields.json` holds the translated fields, for the site and the script.
- Storyblok may put the language in front of `full_slug` (`sv/home`). `Seo`, the page title and the sitemap must
  recognise the homepage and build addresses from the requested path, not from `full_slug`.
- `CmsBar` and `getStoryText` skip translation keys (`title__i18n__sv`), in case a draft contains them.
- `storyblok-revalidate.ts` refreshes `/`, `/sv` and `/tl`. Storyblok publishes all languages of a page together.

**Translated fields**

| Block                                                | Fields                                |
| ---------------------------------------------------- | ------------------------------------- |
| `hero`                                               | `title`, `intro`                      |
| `headline`                                           | `title`, `subtitle`, `paragraph`      |
| `services`, `projects`, `certificates`, `experience` | `title`                               |
| `service`                                            | `title`, `description`                |
| `project`                                            | `title`, `stack`, `link_label`        |
| `showcase`                                           | `title`, `description`, `tools_title` |
| `step`                                               | `title`, `note`                       |
| `assistant`                                          | `title`, `suggestions`                |
| `contact`                                            | `title`, `description`                |
| `button`, `social`                                   | `label`                               |

Not translated: `hero.name`, `tool.title` (product names) and every `card` field. Certificates keep their official
names, and the filters search in them. Images, links and drawings are shared.

## Text in the code

- `src/configs/texts/en.ts`, `sv.ts` and `tl.ts`, with one shared type, so a missing translation fails the type check.
  Text with numbers in it is a function. A `useTexts()` hook reads the current language from `useRouter().locale`.
- It covers the menu labels and buttons, certificate controls and announcements, the chat's own text, the CMS switch and
  bars, the 404 and 500 pages, the site title and description, and all `aria-label`s.
- `ALL_FILTER` stays the internal value; only what is shown is translated. Filter names (`Shopify`, `React`) stay.
- The label of a drawing for screen readers comes from these files in Swedish and Tagalog, by drawing name. In English it
  stays `image.alt`. The photo's `alt` is translated the same way. Other image texts are names, and stay.
- Words inside the drawings (`In review`, `Testing`) stay English: they picture an English tool, and the drawings must
  match their still images.
- Anchors (`#work`) are the same in every language.

## Language switcher

Wide screens, at the right end of the bar. The current language has a mango line and `aria-current='true'`:

```
Carlo Menorias      Tjänster  Jobb  Kompetens  Fråga  Certifikat  Kontakt    EN  SV  TL
                                                                                 ──
```

Phones, in the drawer between the menu links and the contact buttons. The bar itself doesn't change:

```
                 [Stäng]
  Tjänster
  Jobb
  ...
  English   Svenska   Tagalog
            ───────
  [ Mejla mig ]
  [ LinkedIn  ]
```

- Each is a plain link to the same page in the other language, with `lang` and `hreflang`, at least 44px high, and with a
  name such as "SV, Svenska" where only the code shows. It is a full page load, on purpose: the entrance animations,
  the chat and the certificate filter all start fresh.
- It also shows on a page without menu links. The phone drawer then needs its button, too.
- The bar must fit at 768px in every language, without wrapping. If it doesn't, the drawer is used up to 1024px in all
  languages (`WIDE_SCREEN` and the matching classes).
- The choice isn't remembered: the address says which language it is.

## Search engines

- Every page has a canonical link to itself. A translated page also has `hreflang` links to all three versions and `x-default` to English, plus
  `og:locale`. As now, only when `NEXT_PUBLIC_SITE_URL` is set.
- The sitemap lists all three addresses of a translated page, each with its alternates, and one address of any other.

## AI chat

- The browser sends the page's language with the question. The server accepts only the three codes and answers 400 to
  anything else; a request without one means English.
- Claude gets the homepage text in that language and is told to answer in it. `assistant-facts.ts` stays English.
- The fixed reply after a refusal is translated. The limits, and never logging questions, stay as they are.

## Putting the translations in Storyblok

- `npm run storyblok:translate`, built on the setup script's `api.mjs` and working the same way: a preview by default,
  `--apply` to save a draft, a backup first, it stops when someone else's changes are unpublished, and it never publishes.
- It marks the fields above as translatable, and fills empty translations from
  that file, which pairs each English text with its Swedish one. A
  translation that is already there is kept. English text without a pair, or a pair without its English text, is reported.
- Claude drafts the translations of the page and of the code. Carlo arranges the fluent readers. They get one Markdown
  page per language, made from the same files, with the English and the translation side by side. Their corrections go
  into the files before the script runs, so the script never has to replace its own text.
- After that, Storyblok holds the real text and later corrections are made there.
- When the English text changes later, the old translation stays until someone updates it. The script's preview lists
  every translated field whose English no longer matches the files. English edits never wait for a translation.
- Only Swedish goes into Storyblok, from `scripts/storyblok-translate/sv.json`. For Tagalog the script only reports what
  is missing from `tl.json` or no longer used.

## Order

1. Check the space (done, see below).
2. Build and test the code against sample content.
3. Draft the translations. Fluent readers check both languages, and their corrections go into the files.
4. Run `storyblok:translate` with Carlo's OK. It saves a draft, so the live page doesn't change. Look at the draft in all
   three languages with `npm run dev`, on phone and desktop sizes, since real text can be longer than sample text. Carlo
   then publishes the page in Storyblok.
5. Merge. Merging releases at once, so it waits for steps 3 and 4. The bump is minor.

Both languages are released together. Steps 4 and 5 change things outside the repository, so each needs Carlo's OK.

## Tests

- The fake Storyblok server supports `language`: it returns translated fields, falls back to English, and prefixes
  `full_slug` the way step 1 showed. `home.json` gets Swedish and Tagalog text, with one field left untranslated.
- New checks: each language's text, `lang`, titles, `hreflang` and sitemap; the switcher by mouse, keyboard and touch; no
  sideways scrolling at 320px and a bar that fits at 768px in all languages; the chat's language and its 400; 404 pages;
  axe on `/sv` and `/tl`; no redirect for a Swedish browser; and the new script against the fake Management API.
- The existing English tests keep passing unchanged, apart from the sitemap and what lists the header's links.
- "First Load JS" is compared before and after. All three text files ship to the browser; the growth should stay under
  5 kB. Otherwise only the current language is passed as a prop.
- `CLAUDE.md` and the README describe languages, the text files and the new script.

## What the check showed

Tested on 2026-12-25 with a temporary page and block, both deleted.

- The free plan accepts Swedish and refuses a second language.
- A field is marked with `translatable: true`, and a translation is stored next to it as `<field>__i18n__sv`.
- With `language=sv`, `lang` is `sv` and `full_slug` is `sv/<slug>`. The response has no `__i18n__` keys.
- A field without a translation returns the English text. One with an empty translation returns an empty text.
- An unknown language such as `tl` returns the English story, without an error.
- `home` was published before Swedish existed, and its published Swedish version is a 404. It has to be published again
  before `/sv` can work, which step 4 does. Check it before merging.
