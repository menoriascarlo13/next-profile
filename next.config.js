/** @type {import('next').NextConfig} */
const nextConfig = {
  // The languages are also in src/configs/languages.ts
  i18n: {
    defaultLocale: 'en',
    localeDetection: false,
    locales: ['en', 'sv', 'tl']
  },
  reactStrictMode: true,
  experimental: {
    scrollRestoration: true
  }
};

module.exports = nextConfig;
