import '@/services/storyblok';

import type { NextApiRequest, NextApiResponse } from 'next';

import askClaude from '@/assistant/askClaude';
import getStoryText from '@/assistant/getStoryText';
import rateLimit from '@/assistant/rateLimit';
import { MAX_QUESTION_LENGTH } from '@/configs/assistant';
import { HOME_PAGE } from '@/configs/const';
import { DEFAULT_LANGUAGE, isLanguage, LanguageType } from '@/configs/languages';
import loadStory from '@/custom-data/loadStory';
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

const getPageText = async (language: LanguageType): Promise<string> => {
  // Always the published page, in development too: drafts are not public
  const { content } = await loadStory({ language, slug: HOME_PAGE, source: { version: 'published' } });

  return getStoryText(content?.body);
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

  const { language = DEFAULT_LANGUAGE } = req.body;
  if (!isLanguage(language)) return res.status(400).json({ error: 'Invalid language' });

  const waitSeconds = rateLimit(getVisitor(req));
  if (waitSeconds > 0) {
    res.setHeader('Retry-After', waitSeconds);
    return res.status(429).json({ error: 'Too many questions' });
  }

  try {
    const pageText = await getPageText(language);

    return res.status(200).json({ answer: await askClaude({ apiKey, language, pageText, question }) });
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
