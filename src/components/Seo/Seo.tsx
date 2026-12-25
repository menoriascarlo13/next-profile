import Head from 'next/head';

import { BRAND_NAME, SITE_URL } from '@/configs/const';
import { getAlternates, getPath, LANGUAGES } from '@/configs/languages';
import useLanguage from '@/hooks/useLanguage';
import useTexts from '@/hooks/useTexts';
import getStoryblokImageUrl from '@/tools/getStoryblokImageUrl';
import { StoryType } from '@/types/Blok';
import { HeroBlok } from '@/types/storyblok/components';

type SeoPropsType = {
  slug: string;
  story?: StoryType | null;
  title: string;
};

const Seo = ({ slug, story, title }: SeoPropsType) => {
  const { description } = useTexts().seo;
  const hero = story?.content?.body?.find((blok): blok is HeroBlok => blok.component === 'hero');
  const profileImage = hero?.profile_image?.filename;
  const language = useLanguage();
  const url = SITE_URL && `${SITE_URL}${getPath(slug, language)}`;
  const alternates = SITE_URL ? getAlternates(slug) : [];

  return (
    <Head>
      <title>{title}</title>
      <link href='/favicon.ico' rel='icon' />
      <meta key='description' content={description} name='description' />
      <meta key='og:type' content='website' property='og:type' />
      <meta key='og:site_name' content={BRAND_NAME} property='og:site_name' />
      <meta key='og:locale' content={LANGUAGES.find(({ code }) => code === language)?.ogLocale} property='og:locale' />
      <meta key='og:title' content={title} property='og:title' />
      <meta key='og:description' content={description} property='og:description' />
      <meta key='twitter:card' content='summary' name='twitter:card' />
      {profileImage && (
        <meta key='og:image' content={getStoryblokImageUrl({ src: profileImage, width: 800 })} property='og:image' />
      )}
      {profileImage && <meta key='og:image:alt' content={BRAND_NAME} property='og:image:alt' />}
      {url && <meta key='og:url' content={url} property='og:url' />}
      {url && <link key='canonical' href={url} rel='canonical' />}
      {alternates.map(({ language: code, path }) => (
        <link key={`alternate-${code}`} href={`${SITE_URL}${path}`} hrefLang={code} rel='alternate' />
      ))}
    </Head>
  );
};

export default Seo;
