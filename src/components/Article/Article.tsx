import type { ComponentType } from 'react';
import { useRef } from 'react';

import CmsLink from '@/components/CmsLink/CmsLink';
import ContactSection from '@/components/ContactSection/ContactSection';
import PageLink from '@/components/PageLink/PageLink';
import SiteHeader from '@/components/SiteHeader/SiteHeader';
import ARTICLE_BLOCKS from '@/configs/article-blocks';
import { BLOG_PAGE } from '@/configs/const';
import { getPath } from '@/configs/languages';
import { ARTICLE_SECTION } from '@/configs/sections';
import usePlayOnView from '@/hooks/usePlayOnView';
import useTexts from '@/hooks/useTexts';
import type { ArticleDateType } from '@/tools/getArticleCard';
import getEditable from '@/tools/getEditable';
import getLinkUrl from '@/tools/getLinkUrl';
import type { ArticleBlockPropsType, ArticleBodyBlokType } from '@/types/Blok';
import type { HomeType, PagePropType, SettingsType } from '@/types/PagePropType';
import type { ArticleBlok } from '@/types/storyblok/components';

import ArticlePicture from './ArticlePicture';

type ArticlePropsType = {
  articleDate?: ArticleDateType | null;
  blok: ArticleBlok;
  hasBlog?: boolean;
  highlights?: PagePropType['highlights'];
  home?: HomeType | null;
  /** Of the story, for an article without a title. */
  name?: string;
  settings?: SettingsType | null;
  slug: string;
};

const COLUMN = 'mx-auto max-w-[960px]';

const ArticleBlock = ({ blok, highlight }: ArticleBlockPropsType<ArticleBodyBlokType>) => {
  const Block = ARTICLE_BLOCKS[blok.component] as ComponentType<ArticleBlockPropsType<ArticleBodyBlokType>> | undefined;

  return Block ? <Block blok={blok} highlight={highlight} /> : null;
};

const Article = ({
  articleDate,
  blok,
  hasBlog = false,
  highlights,
  home = null,
  name,
  settings = null,
  slug
}: ArticlePropsType) => {
  const mainRef = useRef<HTMLElement>(null);
  const { blog } = useTexts();
  const { body, client, cover, kind, link, link_label: linkLabel, role, summary, title } = blok;
  const isProject = kind === 'project';
  const facts = [
    { label: blog.client, text: client?.trim() },
    { label: blog.role, text: role?.trim() }
  ].filter(({ text }) => isProject && text);
  const href = isProject && linkLabel?.trim() ? getLinkUrl(link) : undefined;

  usePlayOnView(mainRef);

  return (
    <>
      <SiteHeader
        contactLinks={[]}
        hasBlog={hasBlog}
        home={home}
        mainRef={mainRef}
        sections={[]}
        settings={settings}
        slug={slug}
      />
      <main ref={mainRef} {...getEditable(blok)}>
        <article className='break-words'>
          <header className='section-frame bg-ground pb-12 pt-2 text-lilac md:pb-16 md:pt-8'>
            <div className={COLUMN}>
              {hasBlog && (
                <PageLink
                  className='mb-5 inline-flex min-h-[44px] items-center hover:underline'
                  href={getPath(BLOG_PAGE)}
                >
                  <span aria-hidden='true' className='mr-2'>
                    ←
                  </span>
                  {blog.all}
                </PageLink>
              )}
              {(kind || articleDate?.date) && (
                <p className='mb-3 flex flex-wrap gap-x-4 text-mango'>
                  {kind && <span className='font-bold'>{blog.kinds[kind]}</span>}
                  {articleDate?.date && <time dateTime={articleDate.dateTime ?? undefined}>{articleDate.date}</time>}
                </p>
              )}
              <h1 className='mb-0 md:mb-0'>{title?.trim() || name}</h1>
              {summary?.trim() && <p className='mt-5 max-w-[680px] text-xl md:text-2xl'>{summary}</p>}
              {facts.length > 0 && (
                <dl className='mt-7 flex flex-wrap gap-x-10 gap-y-4'>
                  {facts.map(({ label, text }) => (
                    <div key={label} className='min-w-0'>
                      <dt className='text-base text-mango'>{label}</dt>
                      <dd>{text}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {href && (
                <p className='mt-5'>
                  <CmsLink
                    className='inline-flex min-h-[44px] max-w-full items-center underline hover:decoration-[3px]'
                    href={href}
                  >
                    <span className='min-w-0'>{linkLabel}</span>
                  </CmsLink>
                </p>
              )}
            </div>
          </header>
          {(cover?.filename || Boolean(body?.length)) && (
            <div className={`section-frame ${ARTICLE_SECTION}`}>
              <div className={`${COLUMN} space-y-10 md:space-y-14`}>
                <ArticlePicture image={cover} priority sizes='(min-width: 1056px) 960px, 92vw' />
                {body?.map((item) => (
                  <ArticleBlock key={item._uid} blok={item} highlight={highlights?.[item._uid]} />
                ))}
              </div>
            </div>
          )}
        </article>
        {home?.contact && <ContactSection blok={home.contact} />}
      </main>
    </>
  );
};

export default Article;
