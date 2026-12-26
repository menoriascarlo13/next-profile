import Head from 'next/head';

import { BRAND_NAME, HOME_PAGE, SITE_URL } from '@/configs/const';
import { getAlternates, getPath, LANGUAGES } from '@/configs/languages';
import useLanguage from '@/hooks/useLanguage';
import useTexts from '@/hooks/useTexts';
import type { ArticleDateType } from '@/tools/getArticleCard';
import getImageSize from '@/tools/getImageSize';
import getStoryblokImageUrl from '@/tools/getStoryblokImageUrl';
import { StoryType } from '@/types/Blok';

type SeoPropsType = {
  /** Null on a page. */
  articleDate?: ArticleDateType | null;
  /** A preview has no public address. */
  isPreview?: boolean;
  slug: string;
  story?: StoryType | null;
  title: string;
};

type ShareImageType = { alt: string; height?: number; url: string; width?: number };

// The size of the cards in public/share/, and the width of covers
const SHARE_WIDTH = 1200;
const SHARE_HEIGHT = 630;

const getCoverImage = (src: string, alt: string): ShareImageType => {
  const url = getStoryblokImageUrl({ src, width: SHARE_WIDTH });
  const size = getImageSize(src);
  if (!size) return { alt, url };

  // An address that stays the same is served in its own size
  const width = url === src ? size.width : Math.min(SHARE_WIDTH, size.width);

  return { alt, height: Math.round((size.height * width) / size.width), url, width };
};

// The page's own description. The homepage's is in the text files, in every language.
const getDescription = (slug: string, content?: StoryType['content']): string | undefined => {
  if (content?.component === 'article') return content.summary?.trim();

  return slug === HOME_PAGE ? undefined : content?.seo_description?.trim();
};

const Seo = ({ articleDate, isPreview = false, slug, story, title }: SeoPropsType) => {
  const { seo } = useTexts();
  const content = story?.content;
  const description = getDescription(slug, content) || seo.description;
  const article = content?.component === 'article' ? content : undefined;
  const cover = article?.cover?.filename;
  const language = useLanguage();
  const hasAddress = SITE_URL && !isPreview;
  const url = hasAddress && `${SITE_URL}${getPath(slug, language)}`;
  const alternates = hasAddress ? getAlternates(slug) : [];
  // Apps need the full address of an image, so without the site's address there is no card
  const card: ShareImageType | undefined = hasAddress
    ? { alt: seo.title, height: SHARE_HEIGHT, url: `${SITE_URL}${seo.shareImage}`, width: SHARE_WIDTH }
    : undefined;
  const image = cover ? getCoverImage(cover, article?.cover?.alt || title) : card;

  return (
    <Head>
      <title>{title}</title>
      <link href='/favicon.ico' rel='icon' />
      <meta key='description' content={description} name='description' />
      <meta key='og:type' content={article ? 'article' : 'website'} property='og:type' />
      <meta key='og:site_name' content={BRAND_NAME} property='og:site_name' />
      <meta key='og:locale' content={LANGUAGES.find(({ code }) => code === language)?.ogLocale} property='og:locale' />
      <meta key='og:title' content={title} property='og:title' />
      <meta key='og:description' content={description} property='og:description' />
      <meta key='twitter:card' content={image ? 'summary_large_image' : 'summary'} name='twitter:card' />
      {article && articleDate?.dateTime && (
        <meta key='article:published_time' content={articleDate.dateTime} property='article:published_time' />
      )}
      {image && <meta key='og:image' content={image.url} property='og:image' />}
      {image?.width && <meta key='og:image:width' content={`${image.width}`} property='og:image:width' />}
      {image?.height && <meta key='og:image:height' content={`${image.height}`} property='og:image:height' />}
      {image && <meta key='og:image:alt' content={image.alt} property='og:image:alt' />}
      {url && <meta key='og:url' content={url} property='og:url' />}
      {url && <link key='canonical' href={url} rel='canonical' />}
      {alternates.map(({ language: code, path }) => (
        <link key={`alternate-${code}`} href={`${SITE_URL}${path}`} hrefLang={code} rel='alternate' />
      ))}
    </Head>
  );
};

export default Seo;
