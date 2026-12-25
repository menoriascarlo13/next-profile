import '@/services/storyblok';

import type { GetStaticProps } from 'next';

import { DEFAULT_LANGUAGE, isLanguage } from '@/configs/languages';
import getPageProps from '@/page/getPageProps';
import Pages from '@/page/Pages';
import { PagePropType } from '@/types/PagePropType';

export const getStaticPaths = async () => ({
  fallback: 'blocking',
  paths: []
});

export const getStaticProps: GetStaticProps<PagePropType> = async ({ locale, params }) => {
  const props = await getPageProps({ language: isLanguage(locale) ? locale : DEFAULT_LANGUAGE, params });

  // Re-check after a minute so a page published later at this URL can appear
  if (!props) return { notFound: true, revalidate: 60 };

  return {
    props,
    // A backup, since Storyblok doesn't try again when refreshing a page after publishing fails
    revalidate: 3600
  };
};

export default Pages;
