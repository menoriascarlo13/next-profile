// The build downloads Figtree from Google. The tests use a system font instead, so a network problem can't fail them.
// Next.js reads this through NEXT_FONT_GOOGLE_MOCKED_RESPONSES and looks up the CSS by its Google Fonts URL.
const css = ['normal', 'italic']
  .map(
    (style) => `@font-face { font-family: 'Figtree'; font-style: ${style}; font-weight: 300 900; src: local('Arial'); }`
  )
  .join('\n');

module.exports = new Proxy({}, { get: () => css });
