import { readFileSync } from 'node:fs';
import path from 'node:path';

import { defineConfig, devices } from '@playwright/test';

const SITE = 'http://localhost:3210';
const SITE_WITHOUT_KEY = 'http://localhost:3211';
const STORYBLOK = 'http://localhost:4010';
// The same content without the blog page
const STORYBLOK_WITHOUT_BLOG = 'http://localhost:4011';
// The same content with a menu that is too long for the bar
const SITE_WITH_LONG_MENU = 'http://localhost:3212';
const STORYBLOK_WITH_LONG_MENU = 'http://localhost:4012';
const CLAUDE = 'http://localhost:4020';

// Set for both sites, so nothing from .env.local is used
const SITE_ENV = {
  ANTHROPIC_BASE_URL: CLAUDE,
  NEXT_PUBLIC_SITE_URL: 'https://example.test',
  NEXT_PUBLIC_STORYBLOK_TOKEN: 'e2e',
  STORYBLOK_API_URL: `${STORYBLOK}/v2`,
  TAGALOG_TEXTS: readFileSync(path.join(__dirname, 'e2e/translations/tl.json'), 'utf8')
};

export default defineConfig({
  forbidOnly: !!process.env.CI,
  fullyParallel: true,
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { height: 900, width: 1440 } } },
    { name: 'mobile', testIgnore: 'setup/**', use: devices['Pixel 7'] }
  ],
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  retries: process.env.CI ? 1 : 0,
  testDir: 'e2e',
  use: {
    baseURL: SITE,
    trace: 'on-first-retry'
  },
  // Servers left over from an earlier run are never reused, so tests can't run against an old build
  webServer: [
    {
      command: 'node e2e/support/storyblok-server.js',
      reuseExistingServer: false,
      stdout: 'pipe',
      url: `${STORYBLOK}/health`
    },
    {
      command: 'node e2e/support/storyblok-server.js',
      env: { MISSING_STORIES: 'blog', PORT: '4011' },
      reuseExistingServer: false,
      stdout: 'pipe',
      url: `${STORYBLOK_WITHOUT_BLOG}/health`
    },
    {
      command: 'node e2e/support/storyblok-server.js',
      env: { PORT: '4012', SETTINGS_FILE: 'long-menu-settings' },
      reuseExistingServer: false,
      stdout: 'pipe',
      url: `${STORYBLOK_WITH_LONG_MENU}/health`
    },
    {
      command: 'node e2e/support/claude-server.js',
      reuseExistingServer: false,
      stdout: 'pipe',
      url: `${CLAUDE}/health`
    },
    {
      command: 'npm run build && npx next start -p 3210',
      env: {
        ...SITE_ENV,
        ANTHROPIC_API_KEY: 'e2e',
        NEXT_FONT_GOOGLE_MOCKED_RESPONSES: path.join(__dirname, 'e2e/support/google-fonts.js'),
        STORYBLOK_PREVIEW_SECRET: 'e2e-preview-secret',
        STORYBLOK_PREVIEW_TOKEN: 'e2e-preview',
        STORYBLOK_WEBHOOK_SECRET: 'e2e-secret'
      },
      reuseExistingServer: false,
      stdout: 'pipe',
      timeout: 180_000,
      // A static file, so a broken page fails its test instead of the server check
      url: `${SITE}/favicon.ico`
    },
    {
      // The same build without a Claude key, the webhook and preview secrets or the blog page. Servers start in order, so the build above is ready.
      command: 'npx next start -p 3211',
      env: {
        ...SITE_ENV,
        ANTHROPIC_API_KEY: '',
        STORYBLOK_API_URL: `${STORYBLOK_WITHOUT_BLOG}/v2`,
        STORYBLOK_PREVIEW_SECRET: '',
        STORYBLOK_PREVIEW_TOKEN: '',
        STORYBLOK_WEBHOOK_SECRET: ''
      },
      reuseExistingServer: false,
      stdout: 'pipe',
      url: `${SITE_WITHOUT_KEY}/favicon.ico`
    },
    {
      command: 'npx next start -p 3212',
      env: { ...SITE_ENV, ANTHROPIC_API_KEY: '', STORYBLOK_API_URL: `${STORYBLOK_WITH_LONG_MENU}/v2` },
      reuseExistingServer: false,
      stdout: 'pipe',
      url: `${SITE_WITH_LONG_MENU}/favicon.ico`
    }
  ]
});
