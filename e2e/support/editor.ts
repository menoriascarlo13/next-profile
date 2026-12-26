import type { Frame, Page } from '@playwright/test';
import type { AccessibilityCheckResult } from '@storyblok/accessibility-checker';

const EDITOR = 'https://app.storyblok.com';
// The parameters Storyblok's editor adds to the address of the page it shows, with the number of the story
const getEditorParams = (storyId: number) => `_storyblok=${storyId}&_storyblok_c=page&_storyblok_tk[space_id]=1`;
export const EDITOR_PARAMS = getEditorParams(1);

type EditorMessage = { action?: string; requestId?: string; result?: AccessibilityCheckResult };
type EditorWindow = Window & { messages: EditorMessage[] };

/** Collects the scripts a page loads, and returns those with this text in them. */
export const getFilesWith = (page: Page, text: string) => {
  const scripts: Promise<string>[] = [];
  page.on('response', (response) => {
    if (response.request().resourceType() === 'script') scripts.push(response.text());
  });

  return async () => (await Promise.all(scripts)).filter((code) => code.includes(text));
};

/** Stops the scripts with this text in them from loading. */
export const blockFilesWith = (page: Page, text: string) =>
  page.route('**/_next/static/**/*.js', async (route) => {
    const response = await route.fetch();

    return (await response.text()).includes(text) ? route.abort() : route.fulfill({ response });
  });

/** Sends the page what Storyblok's editor sends it, such as `{ action: 'input', story }`. */
export const sendToEditorBridge = (site: Frame, event: object) =>
  site.evaluate(async (data) => {
    window.postMessage(data, '*');
    // Long enough for React to undo the change, if something resets it
    await new Promise((resolve) => {
      setTimeout(resolve, 200);
    });
  }, event);

/** What the editor does on every change: it sends the whole story. */
export const sendStory = (site: Frame, story: object) => sendToEditorBridge(site, { action: 'input', story });

/**
 * Opens a page in a frame on Storyblok's own address, because the bridge and the accessibility checker answer nothing
 * else. The spec needs `test.use({ permissions: ['local-network-access'] })`, or Chromium blocks the frame. Waits until
 * the bridge listens, unless `hasBridge` is false.
 */
export const openVisualEditor = async (page: Page, path: string, { hasBridge = true, storyId = 1 } = {}) => {
  const address = `http://localhost:3210${path}${path.includes('?') ? '&' : '?'}${getEditorParams(storyId)}`;
  // Only the editor's page. Any other request to Storyblok, such as for its hosted script, fails the test.
  await page.route(`${EDITOR}/editor`, (route) =>
    route.fulfill({
      body: `<script>
          window.messages = [];
          window.addEventListener('message', ({ data }) => window.messages.push(data));
        </script>
        <iframe src="${address}" width="1200" height="800"></iframe>`,
      contentType: 'text/html'
    })
  );
  await page.goto(`${EDITOR}/editor`);
  const [, site] = page.frames();

  const waitForMessage = async (action: string) => {
    const message = await page.waitForFunction(
      (name) => (window as unknown as EditorWindow).messages.find((item) => item?.action === name),
      action,
      { timeout: 15_000 }
    );

    return message.jsonValue();
  };

  if (hasBridge) await waitForMessage('initialized');

  /** Presses "Check story" in the A11y tab. */
  const check = async () => {
    await waitForMessage('accessibilityReady');
    await page.evaluate(() => window.frames[0].postMessage({ action: 'accessibilityCheck', requestId: '1' }, '*'));
    const message = await waitForMessage('accessibilityCheckResult');

    return message?.result as AccessibilityCheckResult;
  };

  return { check, site };
};
