import clsx from 'clsx';

import DRAWINGS from '@/components/Drawings';
import Image from '@/components/Image/Image';
import { BlokImageType } from '@/types/Blok';

type IllustrationPropsType = {
  /** Name of an animated drawing. Without one, or with a name the code doesn't know, the image is shown. */
  animation?: string;
  className?: string;
  image?: BlokImageType;
  sizes: string;
};

const Illustration = ({ animation, className, image, sizes }: IllustrationPropsType) => {
  const Drawing = DRAWINGS.get(animation ?? '');

  if (!Drawing && !image?.filename) return null;

  return (
    <div className={clsx('relative aspect-[3/2] overflow-hidden rounded-button', className)} data-anim={Drawing && ''}>
      {Drawing ? (
        <Drawing label={image?.alt || undefined} />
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
