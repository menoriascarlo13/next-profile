// Draws the pictures that apps show when someone shares a link: public/share/<language>.jpg.
// Run `npm run share-card` after changing the photo or the text below, and look at the result.
import { chromium } from '@playwright/test';

const PHOTO = 'https://a-us.storyblok.com/f/1015545/800x800/fee06c73d7/1674736930110.jpeg';
const NAME = 'John Carlo Menorias';

// Tagalog uses the English card, because its job title is the same
const CARDS = [
  { experience: '9+ years, from WordPress to React.js', language: 'en', role: 'Frontend Engineer / Developer' },
  { experience: 'Över 9 år, från WordPress till React.js', language: 'sv', role: 'Frontendutvecklare' }
];

const FONTS =
  'https://fonts.googleapis.com/css2?family=Big+Shoulders:opsz,wght@10..72,800&family=Wix+Madefor+Text:wght@400;600&display=block';

// The colours are those of the hero in light mode: ground, mango and lilac
const getHtml = ({ experience, language, role }) => `<!doctype html>
<html lang="${language}">
  <head>
    <link href="${FONTS}" rel="stylesheet" />
    <style>
      * { box-sizing: border-box; margin: 0; }
      body { align-items: center; background: #3c1a78; color: #fff; display: flex; gap: 56px;
        height: 630px; justify-content: space-between; padding: 0 80px; width: 1200px; }
      h1 { color: #ffb52e; font: 800 148px/0.92 'Big Shoulders'; font-variation-settings: 'opsz' 72;
        letter-spacing: -0.01em; }
      p { font: 600 38px/1.3 'Wix Madefor Text'; margin-top: 36px; white-space: nowrap; }
      p + p { color: #f6ddf9; font-size: 30px; font-weight: 400; margin-top: 10px; }
      img { border-radius: 32px; flex: none; height: 470px; object-fit: cover; object-position: 50% 30%; width: 387px; }
    </style>
  </head>
  <body>
    <div><h1>${NAME.replace(' Menorias', '<br />Menorias')}</h1><p>${role}</p><p>${experience}</p></div>
    <img alt="" src="${PHOTO}" />
  </body>
</html>`;

const browser = await chromium.launch();

try {
  const page = await browser.newPage({ viewport: { height: 630, width: 1200 } });

  for (const card of CARDS) {
    await page.setContent(getHtml(card), { waitUntil: 'networkidle' });

    const isReady = await page.evaluate(async () => {
      await document.fonts.ready;
      const families = [...document.fonts].filter(({ status }) => status === 'loaded').map(({ family }) => family);

      return (
        ['Big Shoulders', 'Wix Madefor Text'].every((name) => families.some((family) => family.includes(name))) &&
        document.images[0].naturalWidth > 0
      );
    });
    if (!isReady) throw new Error('The fonts or the photo did not load, so no card was saved.');

    const path = `public/share/${card.language}.jpg`;
    await page.screenshot({ path, quality: 90, type: 'jpeg' });
    console.log(`Saved ${path}`);
  }
} finally {
  await browser.close();
}
