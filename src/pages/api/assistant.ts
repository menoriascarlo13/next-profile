import '@/services/storyblok';

import { getStoryblokApi } from '@storyblok/react';
import type { NextApiRequest, NextApiResponse } from 'next';

import askClaude from '@/assistant/askClaude';
import getStoryText from '@/assistant/getStoryText';
import rateLimit from '@/assistant/rateLimit';
import { MAX_QUESTION_LENGTH } from '@/configs/assistant';
import { HOME_PAGE } from '@/configs/const';
import Consoler from '@/services/consoler';

type ResponseType = { answer: string } | { error: string };

export const config = {
  api: { bodyParser: { sizeLimit: '4kb' } },
  maxDuration: 60
};

// Browsers always send Origin with a POST, and a page can't change it
const isSameSite = ({ headers }: NextApiRequest): boolean => {
  try {
    return new URL(headers.origin ?? '').host === headers.host;
  } catch {
    return false;
  }
};

// Vercel sets this header itself and drops what the visitor sent
const getVisitor = ({ headers, socket }: NextApiRequest): string =>
  String(headers['x-forwarded-for'] ?? '')
    .split(',')[0]
    .trim() ||
  socket.remoteAddress ||
  'unknown';

const getPageText = async (): Promise<string> => {
  // Always the published page, in development too: drafts are not public
  const { data } = await getStoryblokApi().get(`cdn/stories/${HOME_PAGE}`, { cv: Date.now(), version: 'published' });

  return getStoryText(data.story.content?.body);
};

const handler = async (req: NextApiRequest, res: NextApiResponse<ResponseType>) => {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  if (!isSameSite(req)) return res.status(403).json({ error: 'Forbidden' });

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return res.status(404).json({ error: 'Not found' });

  const question = typeof req.body?.question === 'string' ? req.body.question.trim() : '';
  if (!question || question.length > MAX_QUESTION_LENGTH) return res.status(400).json({ error: 'Invalid question' });

  const waitSeconds = rateLimit(getVisitor(req));
  if (waitSeconds > 0) {
    res.setHeader('Retry-After', waitSeconds);
    return res.status(429).json({ error: 'Too many questions' });
  }

  try {
    return res.status(200).json({ answer: await askClaude({ apiKey, pageText: await getPageText(), question }) });
  } catch (error) {
    const { message, name, status } = (error ?? {}) as { message?: string; name?: string; status?: number };
    // The question is left out, since visitors can type private details
    Consoler({
      err: { message, name, status },
      message: 'Unable to answer a question at api/assistant.ts',
      type: 'error'
    });

    return res.status(502).json({ error: 'No answer' });
  }
};

export default handler;
