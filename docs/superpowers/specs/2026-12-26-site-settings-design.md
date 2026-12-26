# Site settings with an editable menu: design

**Why:** Carlo looked for the menu in Storyblok and couldn't find it, because its labels are in the code. Carlo wants to
add, name and order every link there. Settings that belong to the whole site should have one place in Storyblok, so
later ones are added there too.

**Goals**

- One story, **Site settings**, holds what belongs to the whole site. The menu is its first setting.
- Carlo adds, names, orders and removes menu links without touching the code.
- Adding a setting later takes a field and the code that uses it, with no new loading, refreshing or preview work.
- A client's copy of the site gets the settings with one command, and nothing in this code is about Carlo.

**Not goals:** other settings now (see Later), submenus, icons in the menu, a menu per page, and changes to the look of
the menu.

**A failure even if it works:** a menu link that leads nowhere, a menu that disappears because Storyblok has no settings
yet, or a bar that overflows.

Carlo picked the full menu and the separate, general settings story. Everything else is Claude's proposal.

## Approaches

1. **A settings story of its own (picked by Carlo).** One clear place that can grow. It costs one more request when a page
   is built, and work on refreshing and previews, since it isn't a page.
2. A menu field on the homepage. Less work, because other pages already load the homepage. The field would also show on
   every other page, and it is an odd place for later settings. Claude recommended this one before Carlo mentioned
   general settings.
3. Reuse the old `header`, `menu` and `menu-link` blocks. The space has them, with an unpublished story "Header", but no
   code uses them. Dropped: they are only about a header, and a link can't point to a section.

## In Storyblok

**`site_settings`** (content type), used by one story with the slug `settings`

| Field  | Type                     | Notes                                     |
| ------ | ------------------------ | ----------------------------------------- |
| `menu` | blocks, only `menu_item` | Empty: the automatic menu, as it is today |

**`menu_item`**

| Field     | Type               | Notes                                                    |
| --------- | ------------------ | -------------------------------------------------------- |
| `label`   | text, translatable | Without one, the link is hidden                          |
| `section` | option             | A homepage section, by block name, from the list below   |
| `link`    | link, with anchor  | A page or web address. Used only when `section` is empty |

**Sections to choose from.** Each has a fixed anchor, which also works in any other link, such as `/#experience`:

| Section in the list | Block                   | Anchor          |                          |
| ------------------- | ----------------------- | --------------- | ------------------------ |
| Services            | `services`              | `#services`     | exists                   |
| Projects            | `projects`              | `#work`         | exists                   |
| Skills              | `showcase` with icons   | `#skills`       | exists                   |
| Experience          | `experience` with steps | `#experience`   | **new**                  |
| Ask (AI chat)       | `assistant`             | `#ask`          | exists                   |
| Certificates        | `certificates`          | `#certificates` | exists                   |
| Latest articles     | `article_list`          | `#articles`     | **new**, when it is used |
| Contact             | `contact`               | `#contact`      | exists                   |

Existing anchors keep their names, so shared links keep working. The two new ones can be linked to, but don't show in the
automatic menu, which stays as it is. The intro isn't in the list: the name in the bar already leads to the top.

The anchor of `link` is for a place on another page, such as an article. It isn't checked, so a mistyped one opens the top
of that page. For the homepage, use `section`, which is checked.

The name isn't `menu_link`, because its generated type would have the same name as that of the old `menu-link`.

Everything in this story can be read by visitors, like all published content. Never put a secret in it.

## How the menu behaves

- Without a published settings story, or with an empty `menu`, everything stays as it is today, including the Blog link
  that adds itself.
- With links in `menu`, those are the whole menu on every page, in that order. Nothing is added by itself. If every link
  turns out to be hidden, the menu is empty; it doesn't fall back.
- A `section` link leads to `#work` on the homepage and to `/#work` (or `/sv#work`) elsewhere. It is hidden when the
  homepage has no such section or the section has no content, by the same check as today.
- A `link` goes through `getLinkUrl`, and is hidden when that gives nothing. A link to `/blog` is also hidden while
  `hasBlog` is false.
- A link to a page that exists in the visitor's language leads to that version. One to an English-only page gets
  `hrefLang`, as the Blog link does now.
- Two links with the same address: only the first shows.
- The marker for the section on screen follows the order of the sections on the page, not of the menu, and only counts
  sections that are in the menu.
- The name in the bar, the language picker, light and dark mode, and the contact buttons in the drawer don't change.

**Too many links:** today's seven nearly fill the bar at 1200px. When the labels together would be too wide, the Menu
button and the drawer are used at every width. This is estimated from the number of links and the length of the labels,
on the server too, so nothing jumps while the page loads. Measuring in the browser would. The limit has to let today's
menu through in all three languages. The drawer must then stay open on wide screens, where it now closes by itself.

## Languages

- `menu_item.label` is added to `fields.json`. Swedish labels are in Storyblok.
- Tagalog labels are in `tl.json`. Today's labels are added there; a new one shows in English until it is added.
- The labels in `src/configs/texts/` stay, for the automatic menu and as names of the sections for screen readers.

## In the code

- `src/custom-data/loadSettings.ts` loads the story through `loadStory`. Null when it doesn't exist; any other failure
  throws, so the last good page stays cached.
- `getPageProps` loads it together with the rest and passes `settings` to every page, with only the fields in use. A new
  setting is a field added there.
- A section's anchor no longer depends on it having a link in the automatic menu. `Page.tsx` puts it on the `<section>`
  for all eight, once per page, when the section has content.
- One function makes the list of links from the settings, the homepage's sections and `hasBlog`. `SiteHeader` shows it.
- `getPageProps` returns null for any content type other than `page` and `article`. So `/settings` is a 404, and so is
  the old `/header`.
- The sitemap needs no change: it only lists pages and articles.

## Publishing and previews

- When `settings` is published, unpublished, moved or deleted, the webhook refreshes every published page and article, in
  every language they have, since the menu is on all of them. It never tries to refresh `/settings`. The hourly refresh
  stays as a backup.
- `/preview?slug=settings` shows the homepage with the saved settings, so opening the story in the editor shows the menu.
- The preview changes after saving, not with every letter typed. Live typing would need a second story in
  `useLiveStory`, which is a lot for a menu.

## Script

`npm run storyblok:settings` works like `storyblok:blog`: it previews, and `-- --apply` makes the changes. It never
publishes and never changes an existing settings story.

- It adds both blocks and the story `settings` as a draft.
- The draft starts with today's menu: the homepage's sections in their order, then Blog when that page exists, each with
  its Swedish label. Publishing it therefore changes nothing for visitors.
- Ask Carlo before `--apply`. Afterwards run `npm run storyblok:types`.

The order for going live: apply the script, merge the code, then publish the story. The site works at every step.

## Tests

- Menu: order, labels, section links on the homepage and on another page, web links, hidden links (no label, unsafe
  address, empty or missing section, blog without articles), duplicates, too many links, and the drawer.
- No settings story and an empty `menu`: today's menu. The existing tests stay as the proof.
- An outage while loading the settings: the build of the page fails instead of showing another menu.
- Swedish, Tagalog and a missing translation.
- The two new anchors: a menu link to them, the marker while they are on screen, and no change to the automatic menu.
- A page link with an anchor.
- `/settings` is a 404, its preview shows the homepage, and the webhook refreshes articles.
- The script against the fake Management API: preview, apply, and a second run without changes.
- `e2e/content/settings.json` exists already, as a story that isn't a page. The shared sample site needs the automatic
  menu, so the tests with a menu of their own must not change it for tests running at the same time.

`CLAUDE.md` gets a section about the settings and changes under Menu, Languages, Previews and Caching.

**Version:** minor.

## Later

Good candidates for the same story, each its own change: the site name and the name in the footer (`SITE_NAME` and
`BRAND_NAME`), the homepage's title and description for search engines, a default share image, and contact links. With
more than a few fields, group them in tabs in Storyblok.

The old story "Header" and its three blocks can be deleted in Storyblok. Carlo decides; nothing here depends on it.

## Left to the builder

The names of functions, how the width is estimated, and how tests get settings of their own.
