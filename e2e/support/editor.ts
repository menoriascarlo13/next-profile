import type { Frame, Page } from '@playwright/test';
import type { AccessibilityCheckResult } from '@storyblok/accessibility-checker';

const EDITOR = 'https://app.storyblok.com';
// The parameters Storyblok's editor adds to the address of the page it shows, with the number of the story
const getEditorParams = (storyId: number) => `_storyblok=${storyId}&_storyblok_c=page&_storyblok_tk[space_id]=1`;

type EditorMessage = { action?: string; requestId?: string; result?: AccessibilityCheckResult };
type EditorWindow = Window & { messages: EditorMessage[] };

/** Stands in for the script the site loads from Storyblok, and keeps the callbacks for `sendStory`. */
export const BRIDGE_SCRIPT = `window.StoryblokBridge = class {
  on(events, callback) { (window.editorCallbacks ||= []).push(callback); }
};`;

/** The part of the site inside the frame, once it listens to the editor. */
export const getSite = async (page: Page) => {
  const [, site] = page.frames();
  await site.waitForFunction(() => 'editorCallbacks' in window, null, { timeout: 5000 });

  return site;
};

/** What the editor does on every change: it sends the whole story. */
export const sendStory = (site: Frame, story: object) =>
  site.evaluate(
    async (event) => {
      const { editorCallbacks } = window as unknown as { editorCallbacks: ((change: unknown) => void)[] };
      editorCallbacks.forEach((callback) => callback(event));
      // Long enough for React to undo the change, if something resets it
      await new Promise((resolve) => {
        setTimeout(resolve, 200);
      });
    },
    { action: 'input', story }
  );

/**
 * Opens a page in a frame on Storyblok's own address, because the accessibility checker answers nothing else. The spec
 * needs `test.use({ permissions: ['local-network-access'] })`, or Chromium blocks the frame.
 */
export const openVisualEditor = async (page: Page, path: string, storyId = 1) => {
  await page.route(`${EDITOR}/**`, (route) =>
    new URL(route.request().url()).pathname === '/editor'
      ? route.fulfill({
          body: `<script>
              window.messages = [];
              window.addEventListener('message', ({ data }) => window.messages.push(data));
            </script>
            <iframe src="http://localhost:3210${path}${path.includes('?') ? '&' : '?'}${getEditorParams(
            storyId
          )}" width="1200" height="800"></iframe>`,
          contentType: 'text/html'
        })
      : route.fulfill({ body: BRIDGE_SCRIPT, contentType: 'text/javascript' })
  );
  await page.goto(`${EDITOR}/editor`);
  const site = await getSite(page);

  const waitForMessage = async (action: string) => {
    const message = await page.waitForFunction(
      (name) => (window as unknown as EditorWindow).messages.find((item) => item?.action === name),
      action,
      { timeout: 15_000 }
    );

    return message.jsonValue();
  };

  /** Presses "Check story" in the A11y tab. */
  const check = async () => {
    await waitForMessage('accessibilityReady');
    await page.evaluate(() => window.frames[0].postMessage({ action: 'accessibilityCheck', requestId: '1' }, '*'));
    const message = await waitForMessage('accessibilityCheckResult');

    return message?.result as AccessibilityCheckResult;
  };

  return { check, site };
};
