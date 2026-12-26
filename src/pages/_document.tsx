import { Head, Html, Main, NextScript } from 'next/document';

import { BAR_COLORS, DEFAULT_THEME, THEME_SCRIPT } from '@/configs/theme';

const Document = () => (
  // Next.js sets the language from the address
  <Html data-theme={DEFAULT_THEME}>
    <Head>
      <meta content={BAR_COLORS.light} media='(prefers-color-scheme: light)' name='theme-color' />
      <meta content={BAR_COLORS.dark} media='(prefers-color-scheme: dark)' name='theme-color' />
      {/* Text of our own, without anything from a visitor or Storyblok. Must stay below the tags it changes. */}
      {/* eslint-disable-next-line react/no-danger */}
      <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
    </Head>
    <Main />
    <NextScript />
  </Html>
);

export default Document;
