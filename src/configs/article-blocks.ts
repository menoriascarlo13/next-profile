import type { ComponentType } from 'react';

import ArticleCode from '@/components/Article/ArticleCode';
import ArticleCompare from '@/components/Article/ArticleCompare';
import ArticleImage from '@/components/Article/ArticleImage';
import ArticleText from '@/components/Article/ArticleText';
import type { ArticleBlockPropsType, ArticleBodyBlokType } from '@/types/Blok';

// Every block that Storyblok allows in an article needs a component here
type ArticleBlocksType = {
  [Name in ArticleBodyBlokType['component']]: ComponentType<
    ArticleBlockPropsType<Extract<ArticleBodyBlokType, { component: Name }>>
  >;
};

const ARTICLE_BLOCKS = {
  article_code: ArticleCode,
  article_compare: ArticleCompare,
  article_image: ArticleImage,
  article_text: ArticleText
} satisfies ArticleBlocksType;

export default ARTICLE_BLOCKS;
