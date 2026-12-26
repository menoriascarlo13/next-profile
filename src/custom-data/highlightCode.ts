import type { HighlighterCore } from 'shiki/core';

import Consoler from '@/services/consoler';
import type { ArticleBlok, ArticleCodeBlok } from '@/types/storyblok/components';

/** A piece of code in one colour, as CSS. Null is the normal colour. */
export type CodeTokenType = { color: string | null; text: string };

export type HighlightType = { code: string; lines: CodeTokenType[][] };

type LanguageNameType = Exclude<NonNullable<ArticleCodeBlok['language']>, '' | 'text'>;

const THEME = 'site';

// The colours are the --code-* variables in src/styles/custom-components.css
const VARIABLE_PREFIX = '--code-';
const NORMAL_COLOR = `var(${VARIABLE_PREFIX}foreground)`;

const LANGUAGES: Record<LanguageNameType, true> = {
  bash: true,
  css: true,
  html: true,
  javascript: true,
  json: true,
  liquid: true,
  tsx: true,
  typescript: true
};

const isKnown = (language?: string): language is LanguageNameType =>
  Boolean(language) && Object.prototype.hasOwnProperty.call(LANGUAGES, language as string);

// Loaded with the first code example, and then kept
let highlighter: Promise<HighlighterCore> | undefined;

const loadHighlighter = async (): Promise<HighlighterCore> => {
  const [{ createCssVariablesTheme, createHighlighterCore }, { createJavaScriptRegexEngine }] = await Promise.all([
    import('shiki/core'),
    import('shiki/engine/javascript')
  ]);

  return createHighlighterCore({
    engine: createJavaScriptRegexEngine({ forgiving: true }),
    langs: [
      import('shiki/langs/bash.mjs'),
      import('shiki/langs/css.mjs'),
      import('shiki/langs/html.mjs'),
      import('shiki/langs/javascript.mjs'),
      import('shiki/langs/json.mjs'),
      import('shiki/langs/liquid.mjs'),
      import('shiki/langs/tsx.mjs'),
      import('shiki/langs/typescript.mjs')
    ],
    themes: [createCssVariablesTheme({ fontStyle: false, name: THEME, variablePrefix: VARIABLE_PREFIX })]
  });
};

const getHighlighter = () => {
  highlighter ??= loadHighlighter().catch((error) => {
    // The next page tries again
    highlighter = undefined;
    throw error;
  });

  return highlighter;
};

const highlight = async ({ _uid, code, language }: ArticleCodeBlok): Promise<[string, HighlightType][]> => {
  if (!code?.trim() || !isKnown(language)) return [];

  try {
    const { tokens } = (await getHighlighter()).codeToTokens(code, { lang: language, theme: THEME });
    const lines = tokens.map((line) =>
      line.map(({ color, content }) => ({ color: color && color !== NORMAL_COLOR ? color : null, text: content }))
    );

    return [[_uid, { code, lines }]];
  } catch (err) {
    // The page then shows the code in one colour
    Consoler({ err, message: `Unable to colour code in ${language} at highlightCode.ts`, type: 'warn' });

    return [];
  }
};

/**
 * The code examples of an article in colour, by the block's `_uid`. Without the ones in no language or an unknown one.
 * Only for the server: Shiki is far too large for visitors.
 */
const highlightCode = async (body: ArticleBlok['body']): Promise<Record<string, HighlightType>> =>
  Object.fromEntries(
    (await Promise.all((body ?? []).map((blok) => (blok.component === 'article_code' ? highlight(blok) : [])))).flat()
  );

export default highlightCode;
