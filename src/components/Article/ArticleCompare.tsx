import useTexts from '@/hooks/useTexts';
import getEditable from '@/tools/getEditable';
import type { ArticleBlockPropsType } from '@/types/Blok';
import type { ArticleCompareBlok } from '@/types/storyblok/components';

import ArticlePicture from './ArticlePicture';

const ArticleCompare = ({ blok }: ArticleBlockPropsType<ArticleCompareBlok>) => {
  const { blog } = useTexts();
  const { after, before, caption } = blok;
  const pictures = [
    { image: before, label: blog.before },
    { image: after, label: blog.after }
  ].filter(({ image }) => image?.filename);

  if (pictures.length === 0) return null;

  return (
    <figure {...getEditable(blok)}>
      <div className='grid gap-7 md:grid-cols-2'>
        {pictures.map(({ image, label }) => (
          <div key={label} className='min-w-0'>
            <p className='mb-2 font-bold'>{label}</p>
            <ArticlePicture image={image} sizes='(min-width: 1056px) 466px, (min-width: 768px) 46vw, 92vw' />
          </div>
        ))}
      </div>
      {caption?.trim() && <figcaption className='mt-3 text-base'>{caption}</figcaption>}
    </figure>
  );
};

export default ArticleCompare;
