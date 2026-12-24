/* eslint-disable import/prefer-default-export */
import { Big_Shoulders as BigShoulders, Wix_Madefor_Text as WixMadeforText } from 'next/font/google';
import localFont from 'next/font/local';

export const heading = BigShoulders({
  // Next.js has no metrics for this font, so it can't size a fallback to match
  adjustFontFallback: false,
  // Optical size: browsers then use the narrower display shapes for large text, as in the design
  axes: ['opsz'],
  subsets: ['latin'],
  variable: '--font-heading'
});

export const body = WixMadeforText({
  subsets: ['latin'],
  variable: '--font-body'
});

export const anicons = localFont({
  display: 'swap',
  src: '../fonts/Anicons_webfont_kit/AniconsGX.ttf',
  variable: '--font-anicons'
});
