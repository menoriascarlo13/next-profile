import type { ISbStoryData } from '@storyblok/react';

import { getPath, LanguageType } from '@/configs/languages';
import type { BlokImageType } from '@/types/Blok';
import type { ArticleBlok } from '@/types/storyblok/components';

export type ArticleDateType = {
  /** As text, in the language of the page. */
  date: string | null;
  /** Such as 2026-12-25. */
  dateTime: string | null;
};

/** What a list of articles shows of each one. */
export type ArticleCardType = ArticleDateType & {
  cover: Required<BlokImageType> | null;
  kind: 'project' | 'technical' | null;
  path: string;
  summary: string | null;
  title: string;
};

export type ArticleStoryType = ISbStoryData<ArticleBlok>;

const DATE_LOCALES: Record<LanguageType, string> = { en: 'en-GB', sv: 'sv-SE', tl: 'fil-PH' };

// Only the day counts. Storyblok's own field gives `2026-12-25 00:00`, and a publication date `2026-12-25T08:00:00.000Z`.
const parseDay = (value?: string | null): Date | null => {
  const [day] = String(value ?? '').match(/^\d{4}-\d{2}-\d{2}/) ?? [];
  const date = new Date(`${day}T00:00:00Z`);

  return Number.isNaN(date.getTime()) ? null : date;
};

/**
 * The date of an article, or the day it was first published. Only for the server: browsers can write a date in another
 * way, and the page would then differ from its HTML.
 */
export const getArticleDate = (
  { content, first_published_at: publishedAt }: ArticleStoryType,
  language: LanguageType
): ArticleDateType => {
  const date = parseDay(content.date) ?? parseDay(publishedAt);

  return {
    date:
      date && new Intl.DateTimeFormat(DATE_LOCALES[language], { dateStyle: 'medium', timeZone: 'UTC' }).format(date),
    dateTime: date && date.toISOString().slice(0, 10)
  };
};

const getArticleCard = (story: ArticleStoryType, language: LanguageType): ArticleCardType => {
  const { cover, kind, summary, title } = story.content;

  return {
    ...getArticleDate(story, language),
    cover: cover?.filename ? { alt: cover.alt ?? '', filename: cover.filename } : null,
    kind: kind || null,
    // Articles exist in English only
    path: getPath(story.full_slug),
    summary: summary?.trim() || null,
    title: title?.trim() || story.name
  };
};

/** The newest first. The ones without a date come last. */
export const sortCards = (cards: ArticleCardType[]): ArticleCardType[] =>
  [...cards].sort((a, b) => (b.dateTime ?? '').localeCompare(a.dateTime ?? '') || a.title.localeCompare(b.title, 'en'));

export default getArticleCard;
