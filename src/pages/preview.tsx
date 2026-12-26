import '@/services/storyblok';

import type { GetServerSideProps } from 'next';
import type { ParsedUrlQuery } from 'querystring';

import { SETTINGS_STORY } from '@/configs/const';
import { DEFAULT_LANGUAGE } from '@/configs/languages';
import getPageProps from '@/page/getPageProps';
import Pages from '@/page/Pages';
import isSecret from '@/tools/isSecret';
import type { PagePropType } from '@/types/PagePropType';

const getSlug = ({ slug }: ParsedUrlQuery): string[] | null =>
  Array.isArray(slug) ? null : (slug ?? '').split('/').filter(Boolean);

/** Any page as it is saved in Storyblok, also when it isn't published. For Storyblok's editor, with a secret. */
export const getServerSideProps: GetServerSideProps<PagePropType> = async ({ locale, query, res }) => {
  const previewToken = process.env.STORYBLOK_PREVIEW_TOKEN;
  const slug = getSlug(query);

  res.setHeader('Cache-Control', 'private, no-store');
  // The secret is in the address
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Robots-Tag', 'noindex');

  if (
    !previewToken ||
    !slug ||
    locale !== DEFAULT_LANGUAGE ||
    !isSecret(query.secret, process.env.STORYBLOK_PREVIEW_SECRET)
  ) {
    return { notFound: true };
  }

  // Only the slug, so the secret isn't passed on or logged
  const props = await getPageProps({
    language: DEFAULT_LANGUAGE,
    // The site settings have no page of their own, so the homepage shows them
    params: slug.length > 0 && slug.join('/') !== SETTINGS_STORY ? { slug } : {},
    previewToken
  });

  return props ? { props } : { notFound: true };
};

export default Pages;
