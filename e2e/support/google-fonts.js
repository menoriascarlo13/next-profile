// The build downloads the site's fonts from Google. The tests use a system font instead, so a network problem can't
// fail them. Next.js reads this through NEXT_FONT_GOOGLE_MOCKED_RESPONSES and looks up the CSS by its Google Fonts URL.
const css = `@font-face { font-family: 'Test font'; font-style: normal; font-weight: 400 900; src: local('Arial'); }`;

module.exports = new Proxy({}, { get: () => css });
