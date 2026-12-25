# Blog with articles: design

**Why:** Carlo wants to show clients and employers how he works. Later the site may also be the starting point for
client websites, with minimal changes instead of starting from scratch.

**Goals**

- A visitor reads an article, sees how Carlo works, and has an obvious way to contact him or see his projects.
- Two kinds of articles: **project stories** with images, and **technical posts** with code examples.
- Carlo writes, previews and publishes an article in Storyblok, without touching the code.
- A client's copy of the site gets the blog with one command, and nothing in the blog's code is about Carlo.

**Not goals:** filters, tags, search, pages of results, comments, RSS, newsletters, several authors, articles in Swedish
or Tagalog, articles in the AI chat's knowledge, and making the rest of the site reusable (names, colours, the chat,
the homepage setup). That last one is a project of its own, after this.

**A failure even if it works:** published articles that don't show up, a slower homepage, code examples that are hard to
read on a phone, or a blog that a client can't use without a developer.

Carlo picked stacked blocks and the two kinds of articles. Everything else is Claude's proposal.

## Approaches

1. **Stacked blocks (picked by Carlo).** An article is a list of blocks: text, image, code. It works like the homepage,
   and each piece can be clicked and moved in the editor. A technical post becomes many blocks, since every code example
   splits the text.
2. One flowing text with images and code inside it. Faster to write, but less precise to click in the live preview.
   Claude recommended this one.
3. Articles as files in the code. Dropped: a client couldn't edit them without a developer.

## Addresses

- `/blog` is the list and `/blog/<slug>` an article. In Storyblok this is a folder `blog` with a start page of type
  `page`, and stories of type `article` inside it. The existing `[[...slug]].tsx` serves both.
- Storyblok gives a folder's start page a `full_slug` with a slash at the end (`blog/`). Remove it wherever an address is
  built from `full_slug` (sitemap, refresh).
- Both exist in English only. `/sv/blog` and `/tl/blog` give a 404, as `TRANSLATED_PAGES` already does.

## Blocks in Storyblok

**`article`** (content type)

| Field        | Type                           | Notes                                                           |
| ------------ | ------------------------------ | --------------------------------------------------------------- |
| `title`      | text                           | The `h1`. Empty: the story's name                               |
| `summary`    | textarea                       | Under the title, in the list, and in search and share previews  |
| `kind`       | option: `project`, `technical` | Label on the card and the article. Empty: no label              |
| `date`       | date, no time                  | Shown and used for the order. Empty: the first publication date |
| `cover`      | image                          | Top of the article, the card and the share image. Can be empty  |
| `client`     | text                           | Project stories only                                            |
| `role`       | text                           | Project stories only                                            |
| `link`       | link                           | Project stories only, e.g. the finished site                    |
| `link_label` | text                           | The link shows only with both a label and a safe address        |
| `body`       | blocks, only the four below    |                                                                 |

A date in the future doesn't hide an article. Publishing decides that.

**Inside an article**

| Block             | Fields                                              | Shows                                                             |
| ----------------- | --------------------------------------------------- | ----------------------------------------------------------------- |
| `article_text`    | `text` (rich text)                                  | Headings 2 and 3, bold, italic, links, lists, quotes, inline code |
| `article_image`   | `image`, `caption`                                  | One image, wider than the text                                    |
| `article_compare` | `before`, `after`, `caption`                        | Two labelled images, side by side; stacked on phones              |
| `article_code`    | `code` (textarea), `language` (option), `file_name` | A code example                                                    |

The rich text toolbar offers only what is listed. Languages for code: plain text, HTML, CSS, JavaScript, TypeScript, TSX,
JSON, Liquid and Bash. An empty block shows nothing.

**`article_list`** (section on a page): `title` and `limit` (number, empty shows all). It is used twice:

- on the `blog` page, under a `headline` block that gives the page its `h1` and, in `paragraph`, its intro (its `subtitle` is an `h4`, which would skip levels);
- on the homepage with limit 3. Carlo adds it there by hand and chooses its place; after `projects` is suggested.

**`page`** gets `seo_description`, used on every page except the homepage, whose description stays in the text files.

## What visitors see

```
/blog                                      /blog/<slug>
┌──────────────────────────────┐           ┌──────────────────────────────┐
│ Carlo Menorias    menu       │ ube       │ Carlo Menorias    menu       │ ube
│ Blog                (h1)     │           │ ← All articles               │
│ Intro                        │           │ PROJECT STORY · 25 Dec 2026  │
├──────────────────────────────┤           │ Title               (h1)     │
│ [cover]  [cover]  [cover]    │ lilac     │ Summary                      │
│ KIND · date                  │           │ Client · Role · Link         │
│ Title (link)                 │           ├──────────────────────────────┤
│ Summary                      │           │        [ cover ]             │ white
├──────────────────────────────┤           │   text, at most 68 letters   │
│ Contact                      │ ube       │ [ image, wider than text ]   │
└──────────────────────────────┘           │ ┌ file.ts ─────────────┐     │
                                           │ │ code (ube-dark)      │     │
                                           ├─┴──────────────────────┴─────┤
                                           │ Contact                      │ ube
                                           └──────────────────────────────┘
```

- Cards: one per row on phones, two from `md`, three from `xl`. The title is the link. A card without a cover starts with
  its text. In the homepage's section the card titles are `h3` under the section's `h2`. On `/blog` the `article_list`
  has no title, so the card titles are `h2`.
- The list is sorted by date, newest first, then by title. On `/blog` without articles it says there are none yet. On the
  homepage the whole section is hidden.
- `/blog` and every article end with the **homepage's `contact` block**, so the details are edited in one place. Neither
  has a contact block of its own.
- Titles and cards enter like the homepage's (`data-enter`). The text of an article doesn't move.
- On `/sv` and `/tl` the homepage's cards have their label and date in that language. The title and summary are marked
  `lang='en'`, and a line says the articles are in English.
- Images need alt text from Storyblok. Wide images get `sizes` that match their width, and only the cover on an article
  has `priority`.

## Menu

- **Blog** links to `/blog` in every language. It shows once an article is published, after the section links.
- `/blog` and articles have no sections for the menu, so they show the homepage's links with full addresses (`/#work`).
  Rule: a page without menu links of its own shows the homepage's.
- Carlo's name leads to `/` on every page but the homepage, where it still goes to the top.
- Check that the bar still fits at 1024px in Tagalog. If it doesn't, raise `WIDE_SCREEN` and the matching `lg` classes
  rather than shrinking the text.

## Loading

- `getStaticProps` loads the story. Then, in parallel and only when the page needs them: the article list (when the page
  has an `article_list`, or to know whether Blog is in the menu) and the homepage's story (for the menu and contact).
  Only the fields that are shown go to the browser. The article list is loaded without `body`.
- If one of these fails, `getStaticProps` throws, so the last good page stays. A homepage that doesn't exist (404) is not
  a failure: the page then has no homepage links and no contact.
- In development the list includes drafts, like stories do today.
- Dates are formatted on the server and passed as text, so the server and browser never disagree.

## Text and code

- A small React component turns the rich text into elements. It doesn't use Storyblok's `renderRichText`, which returns
  HTML and would need `dangerouslySetInnerHTML`. Unknown nodes show their text. A heading 1 becomes a heading 2.
- Links in the text and the `link` field can go to another page on this site. Storyblok gives those without a slash in front
  (`blog/my-post`), which `getLinkUrl` drops today, so it learns them, with `home` as `/`. Email links work too. Unsafe
  addresses are still dropped.
- Code is coloured in `getStaticProps` with [Shiki](https://shiki.style), as a list of words with a colour name, never
  HTML. Shiki must not be in the browser's files: compare "First Load JS" before and after.
- The colours are CSS variables in one place, with at least 4.5:1 contrast on `ube-dark`.
- Long lines scroll inside the code block, never the page. The block can be focused and scrolled by keyboard and has a
  label. No copy button.
- While someone types in the editor, that code block shows without colours until it is saved.

## Previewing a draft

Today the live site only loads published stories, so a new article would be a 404 in the editor until it is published.

- A new route, `/preview?secret=<secret>&slug=<slug>`, loads the draft on each request (`getServerSideProps`) and shows it
  with the same components. Storyblok adds the slug to the end of the address by itself. Check this first.
- `STORYBLOK_PREVIEW_SECRET` protects it, compared in constant time. A wrong or missing secret gives a 404. Storyblok's
  own `_storyblok_tk` signature isn't used: it has a time in it, so a long editing session would end in a 404.
- It works for every page, in English, and the lists on it include drafts. Swedish is previewed with the current address.
- It loads drafts with a server-only `STORYBLOK_PREVIEW_TOKEN`, is never cached, has `noindex` and
  `Referrer-Policy: no-referrer`, and is in `robots.txt` under `Disallow`.
- Carlo adds the address as an extra preview address in Storyblok, and the current one stays. If the free plan allows only
  one, he switches to it while writing.
- The token that visitors get, `NEXT_PUBLIC_STORYBLOK_TOKEN`, must be a "public" one in Vercel. A "preview" one lets anyone
  read unpublished articles. Carlo checks this before he writes the first draft. If it is a preview token, he replaces it
  in Vercel, redeploys, and then deletes the old one. Development keeps a preview token in `.env.local`.

## Refreshing after publishing

`storyblok-revalidate.ts` refreshes only the homepage today, and anyone can call it.

- It accepts only `POST` with the right `secret` in the address, compared in constant time. The secret is
  `STORYBLOK_WEBHOOK_SECRET`; without it the route refuses everything. Storyblok's signed webhooks would be better, but
  they are only in its paid plans, and this space uses the free one.
- It refreshes the homepage in every language, `/blog`, and the story in the message: `full_slug`, and `old_full_slug`
  when it was moved. An address that no longer exists must become a 404 and not an error.
- One failure doesn't stop the others, but the answer is then a 500, so it shows in Storyblok's log. Answers are JSON.
- Storyblok doesn't try again after a failure. So every page also gets `revalidate: 3600`, as a backup. The same hour
  brings changes to the homepage's menu and contact to the older articles.

## Search and sharing

- Title: `<article title> | <brand name>`. Description: the summary, or the shared one when it is empty.
- `og:type` is `article`, with `article:published_time`. With a cover, `og:image` is the cover at 1200px and the Twitter
  card is `summary_large_image`.
- The sitemap also lists stories of type `article`.

## Setup script

`npm run storyblok:blog` previews and `-- --apply` creates the blocks and fields above, and the folder `blog` with its
start page as a draft. It shares the code of `storyblok:setup`, but none of its content.

- It never publishes, never changes the homepage, and never changes or removes an existing field. A second run changes
  nothing.
- `STORYBLOK_SPACE_ID` picks the space, with Carlo's as the default. The space needs the `page` and `headline` blocks;
  without them it stops before writing anything.
- `article_list` goes in the folder of blocks that `page` allows, or in its list of names, as `storyblok:setup` does. The
  four article blocks go in neither.
- A client's space starts with the same blocks as Carlo's and is in the US region, like today. Another region is part of the
  later project that makes the whole site reusable.
- Ask Carlo before running it with `--apply`. It has to run before the code is written, because the block types are
  generated from Storyblok.

## Rules for reuse

- No name, address or text about Carlo in blog code. Visitor text is in `src/configs/texts/`, in all three languages where
  the homepage shows it.
- `article_list.title` is added to `src/translations/fields.json`, and the block to `SKIPPED_BLOCKS` in `getStoryText.ts`,
  so the chat doesn't use it.
- `article` and `article_list` are registered in `components-config.ts`. The four article blocks have a map of their own,
  next to it.

## Tests

- Sample articles in `e2e/content/blog/`: a project story, a technical post, and one with every field empty.
- `e2e/blocks/article_list.spec.ts` and the block in `home.json`, `empty.json` and `blank-items.json` as usual.
  `coverage.spec.ts` skips `article` like `page`, and checks that every article block is in a sample article.
- Covered: order and limit, the empty list, both kinds, unsafe links, the menu from an article, language pages, meta tags,
  sitemap, 320px without sideways scrolling, axe, the preview with a right, wrong and missing secret, and the refresh route with a right, wrong
  and missing secret, a moved and a deleted article.
- The stand-in Storyblok server needs lists by type without `body`, folder start pages, and drafts for the preview route.
  It must still refuse drafts to every other route.
- `e2e/setup/` covers the new script.

## Building and going live

Three pull requests, in this order:

1. `fix:` the refresh route. Before merging, Carlo adds `STORYBLOK_WEBHOOK_SECRET` in Vercel. After it is live, he adds
   the secret to the webhook's address in Storyblok. In between, changes take up to an hour to appear.
2. `feat:` the blog. Nothing changes for visitors until Carlo publishes an article and the `blog` page and adds
   `article_list` to the homepage.
3. `feat:` the draft preview. Carlo adds `STORYBLOK_PREVIEW_TOKEN` and `STORYBLOK_PREVIEW_SECRET` in Vercel and the preview address in Storyblok.

Each updates `CLAUDE.md`. Carlo publishes the `blog` page before or together with the first article, or the menu link
leads to a 404. The menu link therefore also requires that `blog` is published.

## Left to the builder

File and component names, exact sizes and spacing within the site's look, the code colours, how the setup scripts share
their code, and the wording of visitor text, which Carlo reads before it goes live.
