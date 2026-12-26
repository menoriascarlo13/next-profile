import type { LanguageType } from '../src/configs/languages';
import getArticleCard, { sortCards } from '../src/tools/getArticleCard';
import getLimit from '../src/tools/getLimit';
import emptyArticle from './content/blog/empty-article.json';
import projectStory from './content/blog/project-story.json';
import technicalPost from './content/blog/technical-post.json';
import { expect, test } from './support/test';

type StoryType = Parameters<typeof getArticleCard>[0];

const getCard = (story: object, language: LanguageType = 'en') => getArticleCard(story as StoryType, language);

test('a card has what the list shows', () => {
  expect(getCard(projectStory)).toEqual({
    cover: { alt: 'Project story cover', filename: '/400.svg' },
    date: '2 May 2026',
    dateTime: '2026-05-02',
    kind: 'project',
    path: '/blog/project-story',
    summary: 'Project story summary',
    title: 'Project story title'
  });
});

test('an empty article falls back to its name and first publication', () => {
  expect(getCard(emptyArticle)).toEqual({
    cover: null,
    date: '15 Jan 2026',
    dateTime: '2026-01-15',
    kind: null,
    path: '/blog/empty-article',
    summary: null,
    title: 'Empty article'
  });
});

test('dates follow the language', () => {
  expect(getCard(technicalPost, 'sv').date).toBe('10 juni 2026');
  expect(getCard(technicalPost, 'tl').date).toContain('2026');
  expect(getCard(technicalPost, 'tl').date).not.toBe(getCard(technicalPost, 'en').date);
});

test('an unreadable date counts as empty', () => {
  const getDate = (date: string) =>
    getCard({ ...emptyArticle, content: { ...emptyArticle.content, date }, first_published_at: null }).dateTime;

  expect(getDate('soon')).toBeNull();
  expect(getDate('2026-13-45 00:00')).toBeNull();
  expect(getDate('')).toBeNull();
});

test('cards are sorted by date, newest first, then by title', () => {
  const card = getCard(emptyArticle);
  const cards = [
    { ...card, dateTime: null, title: 'No date' },
    { ...card, dateTime: '2026-01-01', title: 'B' },
    { ...card, dateTime: '2026-06-10', title: 'C' },
    { ...card, dateTime: '2026-01-01', title: 'A' }
  ];

  expect(sortCards(cards).map(({ title }) => title)).toEqual(['C', 'A', 'B', 'No date']);
});

test('only a whole number above 0 is a limit', () => {
  expect(getLimit('3')).toBe(3);
  ['', undefined, '0', '-1', '2.5', 'all'].forEach((value) => expect(getLimit(value)).toBe(Infinity));
});
