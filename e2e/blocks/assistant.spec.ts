import { randomUUID } from 'node:crypto';

import type { Page } from '@playwright/test';

import { TEXTS } from '../../src/configs/texts';
import { expect, test } from '../support/test';

const SITE = 'http://localhost:3210';
const SITE_WITHOUT_KEY = 'http://localhost:3211';
const API = '/api/assistant';

// The browser logs the 429 and 502 answers these tests cause
test.use({ expectErrorPage: true });

// Visitors are told apart by this header, so tests don't use up each other's questions
const getHeaders = (visitor: string = randomUUID()) => ({ origin: SITE, 'x-forwarded-for': visitor });

const getField = (page: Page) => page.getByRole('textbox', { name: 'Your question' });

test.describe('in the page', () => {
  test.beforeEach(async ({ page }) => {
    await page.setExtraHTTPHeaders({ 'x-forwarded-for': randomUUID() });
    await page.goto('/');
  });

  test('a typed question is answered, and replaces the suggestions', async ({ page }) => {
    await expect(page.getByRole('heading', { level: 2, name: 'Assistant title' })).toBeVisible();
    await expect(page.getByText(/AI by Claude\. It can be wrong/)).toBeVisible();

    await getField(page).fill('What is this?');
    await page.keyboard.press('Enter');
    await expect(page.getByText('Looking for an answer…')).toBeVisible();
    await expect(page.getByText('Answer to: What is this?', { exact: true })).toBeVisible();
    await expect(page.getByText('Looking for an answer…')).toHaveCount(0);
    await expect(getField(page)).toHaveValue('');
    await expect(page.getByRole('button', { name: 'First question?' })).toHaveCount(0);
  });

  test('a suggestion asks its question and keeps the keyboard position', async ({ page }) => {
    await page.getByRole('button', { name: 'First question?' }).focus();
    await page.keyboard.press('Enter');

    await expect(page.getByText('Answer to: First question?', { exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.activeElement?.closest('#ask')?.id)).toBe('ask');
  });

  test('a failure shows a message and keeps the question', async ({ page }) => {
    await getField(page).fill('Fail');
    await page.getByRole('button', { exact: true, name: 'Ask' }).click();

    // The server tries Claude twice first, which takes a while when many tests run at once
    await expect(page.locator('#ask').getByRole('alert')).toContainText('Please try again', { timeout: 15_000 });
    await expect(getField(page)).toHaveValue('Fail');
  });

  test('questions stop at 400 characters', async ({ page }) => {
    await expect(getField(page)).toHaveAttribute('maxlength', '400');
  });
});

test('the page sends its language with a question', async ({ page }) => {
  await page.setExtraHTTPHeaders({ 'x-forwarded-for': randomUUID() });
  await page.goto('/sv');
  const request = page.waitForRequest(`**${API}`);
  await page.getByRole('textbox', { name: TEXTS.sv.assistant.field }).fill('Hej');
  await page.keyboard.press('Enter');

  expect((await request).postDataJSON()).toEqual({ language: 'sv', question: 'Hej' });
  // The site loads the homepage for each question, and waits its turn when many tests run at once
  await expect(page.getByText('Answer to: Hej', { exact: true })).toBeVisible({ timeout: 15_000 });
});

test.describe('API route', () => {
  test('uses the published homepage text and the facts', async ({ request }) => {
    const response = await request.post(API, { data: { question: 'Sources' }, headers: getHeaders() });
    const { answer } = await response.json();

    expect(response.status()).toBe(200);
    expect(answer).toContain('Services title');
    expect(answer).toContain('Icon one');
    expect(answer).toContain('Redirects for 11 markets');
    // Not the example questions, addresses or settings
    expect(answer).not.toContain('First question?');
    expect(answer).not.toContain('Latest articles');
    expect(answer).not.toContain('https://');
    expect(answer).not.toContain('/400.svg');
  });

  test('answers in the language of the page, from the page in that language', async ({ request }) => {
    const ask = async (language?: string) => {
      const data = { language, question: 'Sources' };
      return (await (await request.post(API, { data, headers: getHeaders() })).json()).answer;
    };

    const swedish = await ask('sv');
    expect(swedish).toContain('Hero title (sv)');
    // Emptied in Storyblok, so in English
    expect(swedish).toContain('Projects title');
    expect(swedish).toContain('Answer in Swedish');
    expect(await ask('tl')).toContain('Hero title (tl)');
    const english = await ask();
    expect(english).toContain('Answer in English');
    expect(english).not.toContain('(sv)');
  });

  test('refuses in the language of the page', async ({ request }) => {
    const data = { language: 'tl', question: 'Refuse' };
    const response = await request.post(API, { data, headers: getHeaders() });

    expect((await response.json()).answer).toBe(TEXTS.tl.assistant.noAnswer);
  });

  test('rejects languages the site does not have', async ({ request }) => {
    const statuses = await Promise.all(
      ['de', '', 5, null].map(async (language) =>
        (await request.post(API, { data: { language, question: 'Hi' }, headers: getHeaders() })).status()
      )
    );

    expect(statuses).toEqual([400, 400, 400, 400]);
  });

  test('gives a normal answer when Claude refuses, and an error when it is cut off', async ({ request }) => {
    const refused = await request.post(API, { data: { question: 'Refuse' }, headers: getHeaders() });
    expect((await refused.json()).answer).toContain('contact section');

    const cutOff = await request.post(API, { data: { question: 'Cut off' }, headers: getHeaders() });
    expect(cutOff.status()).toBe(502);
    expect(await cutOff.json()).toEqual({ error: 'No answer' });
  });

  test('rejects other sites, methods and invalid questions', async ({ request }) => {
    const ask = async (data: unknown, headers: Record<string, string> = getHeaders()) =>
      (await request.post(API, { data, headers })).status();

    expect((await request.get(API)).status()).toBe(405);
    expect(await ask({ question: 'Hi' }, {})).toBe(403);
    expect(await ask({ question: 'Hi' }, { origin: 'https://example.com' })).toBe(403);
    expect(await ask({ question: ' ' })).toBe(400);
    expect(await ask({ question: ['Hi'] })).toBe(400);
    expect(await ask({ question: 'a'.repeat(401) })).toBe(400);
    expect(await ask({ question: 'a'.repeat(400) })).toBe(200);
  });

  test('stops after 10 questions from one visitor', async ({ request }) => {
    const headers = getHeaders();
    const ask = () => request.post(API, { data: { question: 'Hi' }, headers });

    const statuses = (await Promise.all(Array.from({ length: 10 }, ask))).map((response) => response.status());
    expect(statuses).toEqual(Array(10).fill(200));

    const eleventh = await ask();
    expect(eleventh.status()).toBe(429);
    expect(Number(eleventh.headers()['retry-after'])).toBeGreaterThan(0);
  });
});

test('without a key there is no section, menu link or route', async ({ page, request }) => {
  await page.goto(`${SITE_WITHOUT_KEY}/no-key`);
  await expect(page.getByRole('heading', { name: 'No key' })).toBeVisible();
  await expect(page.getByText('Assistant title')).toHaveCount(0);
  // The homepage's links, which have the chat only with a key
  const menu = page.locator('.menu-drawer nav').first();
  await expect(menu).toContainText('Services');
  await expect(menu).not.toContainText('Ask');

  const response = await request.post(`${SITE_WITHOUT_KEY}${API}`, {
    data: { question: 'Hi' },
    headers: { ...getHeaders(), origin: SITE_WITHOUT_KEY }
  });
  expect(response.status()).toBe(404);
});
