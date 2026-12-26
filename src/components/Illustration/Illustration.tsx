import clsx from 'clsx';

import DRAWINGS, { isDrawing } from '@/components/Drawings';
import Image from '@/components/Image/Image';
import { DEFAULT_LANGUAGE } from '@/configs/languages';
import useLanguage from '@/hooks/useLanguage';
import useTexts from '@/hooks/useTexts';
import { BlokImageType } from '@/types/Blok';

type IllustrationPropsType = {
  /** Name of an animated drawing. Without one, or with a name the code doesn't know, the image is shown. */
  animation?: string;
  className?: string;
  image?: BlokImageType;
  sizes: string;
};

const Illustration = ({ animation, className, image, sizes }: IllustrationPropsType) => {
  const language = useLanguage();
  const { drawings } = useTexts();
  const Drawing = isDrawing(animation) ? DRAWINGS[animation] : undefined;
  // Storyblok holds the text of an image in English only
  const label = isDrawing(animation) && language !== DEFAULT_LANGUAGE ? drawings[animation] : image?.alt;

  if (!Drawing && !image?.filename) return null;

  return (
    <div
      className={clsx('dim relative aspect-[3/2] overflow-hidden rounded-button', className)}
      data-anim={Drawing && ''}
    >
      {Drawing ? (
        <Drawing label={label || undefined} />
      ) : (
        <Image
          alt={image?.alt || ''}
          className='object-cover'
          placeholder='empty'
          sizes={sizes}
          src={image?.filename || undefined}
        />
      )}
    </div>
  );
};

export default Illustration;
