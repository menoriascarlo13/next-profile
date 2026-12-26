import getEditable from '@/tools/getEditable';
import type { ArticleBlockPropsType } from '@/types/Blok';
import type { ArticleImageBlok } from '@/types/storyblok/components';

import ArticlePicture from './ArticlePicture';

const ArticleImage = ({ blok }: ArticleBlockPropsType<ArticleImageBlok>) => {
  const { caption, image } = blok;

  if (!image?.filename) return null;

  return (
    <figure {...getEditable(blok)}>
      <ArticlePicture image={image} sizes='(min-width: 1056px) 960px, 92vw' />
      {caption?.trim() && <figcaption className='mt-3 text-base'>{caption}</figcaption>}
    </figure>
  );
};

export default ArticleImage;
