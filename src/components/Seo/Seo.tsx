import Head from 'next/head';

import { BRAND_NAME, HOME_PAGE, SITE_URL } from '@/configs/const';
import useTexts from '@/hooks/useTexts';
import getStoryblokImageUrl from '@/tools/getStoryblokImageUrl';
import { StoryType } from '@/types/Blok';
import { HeroBlok } from '@/types/storyblok/components';

type SeoPropsType = {
  story?: StoryType | null;
  title: string;
};

const Seo = ({ story, title }: SeoPropsType) => {
  const { description } = useTexts().seo;
  const hero = story?.content?.body?.find((blok): blok is HeroBlok => blok.component === 'hero');
  const profileImage = hero?.profile_image?.filename;
  const slug = story?.full_slug === HOME_PAGE ? '' : story?.full_slug;
  const url = SITE_URL && story?.full_slug ? `${SITE_URL}/${slug}` : undefined;

  return (
    <Head>
      <title>{title}</title>
      <link href='/favicon.ico' rel='icon' />
      <meta key='description' content={description} name='description' />
      <meta key='og:type' content='website' property='og:type' />
      <meta key='og:site_name' content={BRAND_NAME} property='og:site_name' />
      <meta key='og:title' content={title} property='og:title' />
      <meta key='og:description' content={description} property='og:description' />
      <meta key='twitter:card' content='summary' name='twitter:card' />
      {profileImage && (
        <meta key='og:image' content={getStoryblokImageUrl({ src: profileImage, width: 800 })} property='og:image' />
      )}
      {profileImage && <meta key='og:image:alt' content={BRAND_NAME} property='og:image:alt' />}
      {url && <meta key='og:url' content={url} property='og:url' />}
      {url && <link key='canonical' href={url} rel='canonical' />}
    </Head>
  );
};

export default Seo;
