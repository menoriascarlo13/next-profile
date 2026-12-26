# Share card: design

**Why:** a shared link showed little or nothing. The site already sent a title, a description and a square photo, but
asked for the small preview, gave no image size, and had no image on `/blog`.

**Goal:** every shared page shows a large picture with the name, job title and photo.

**Not goals:** a card per page or article, and editing the card in Storyblok.

## Approaches

1. **A designed picture as a fixed file (picked by Carlo).** Simple and reliable. A new photo or job title means making it
   again.
2. **The current photo with its size.** Least work, but square, so large previews cut it off.
3. **A picture made from Storyblok on request.** Always up to date, but more code for something that rarely changes.

## Design

- `npm run share-card` draws `public/share/en.jpg` and `sv.jpg`, 1200 x 630, with the site's fonts and colours. Tagalog
  uses the English one, because its job title is the same.
- `seo.shareImage` in the text files picks the card for a language, so a new language can't be forgotten.
- `Seo` gives the image, its size and the large preview style on every page. An article with a cover keeps its cover.
- Without `NEXT_PUBLIC_SITE_URL`, and in previews, there is no card, because apps need the full address.
