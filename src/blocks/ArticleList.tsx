import Link from 'next/link';

import Illustration from '@/components/Illustration/Illustration';
import { HOME_PAGE } from '@/configs/const';
import { DEFAULT_LANGUAGE } from '@/configs/languages';
import useLanguage from '@/hooks/useLanguage';
import useTexts from '@/hooks/useTexts';
import getEditable from '@/tools/getEditable';
import getLimit from '@/tools/getLimit';
import { BlockPropsType } from '@/types/Blok';
import { ArticleListBlok } from '@/types/storyblok/components';

const ArticleList = ({ articles = [], blok, hasHeading, headingClassName, slug }: BlockPropsType<ArticleListBlok>) => {
  const language = useLanguage();
  const { blog } = useTexts();
  const items = articles.slice(0, getLimit(blok.limit));
  const title = blok.title?.trim();
  // Without a title above them, the articles follow the page's own heading
  const Heading = title || hasHeading ? 'h3' : 'h2';
  // Articles exist in English only
  const articleLanguage = language === DEFAULT_LANGUAGE ? undefined : DEFAULT_LANGUAGE;

  if (items.length === 0 && slug === HOME_PAGE) return null;

  return (
    <section {...getEditable(blok)}>
      {title && (
        <h2 className={headingClassName} data-enter='title'>
          {title}
        </h2>
      )}
      {items.length === 0 && <p>{blog.none}</p>}
      {items.length > 0 && blog.inEnglish && <p className='mb-7'>{blog.inEnglish}</p>}
      {items.length > 0 && (
        <ul className='grid gap-x-7 gap-y-9 md:grid-cols-2 md:gap-y-12 xl:grid-cols-3'>
          {items.map(({ cover, date, dateTime, kind, path, summary, title: articleTitle }) => (
            <li key={path} className='group relative min-w-0' data-enter=''>
              {cover && (
                <Illustration
                  className='mb-4'
                  image={cover}
                  sizes='(min-width: 1280px) 376px, (min-width: 768px) 46vw, 92vw'
                />
              )}
              {(kind || date) && (
                <p className='mb-1 flex flex-wrap gap-x-4'>
                  {kind && <span className='font-bold'>{blog.kinds[kind]}</span>}
                  {date && <time dateTime={dateTime ?? undefined}>{date}</time>}
                </p>
              )}
              <Heading className='mb-1 font-body text-2xl font-bold leading-[1.25] md:mb-1 md:text-2xl md:leading-[1.25]'>
                {/* The link covers the whole card */}
                <Link
                  className='after:absolute after:inset-0 group-hover:underline'
                  href={path}
                  hrefLang={articleLanguage}
                  lang={articleLanguage}
                  locale={DEFAULT_LANGUAGE}
                >
                  {articleTitle}
                </Link>
              </Heading>
              {summary && <p lang={articleLanguage}>{summary}</p>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default ArticleList;
