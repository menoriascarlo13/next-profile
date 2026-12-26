import Image from '@/components/Image/Image';
import getImageSize from '@/tools/getImageSize';
import type { BlokImageType } from '@/types/Blok';

type ArticlePicturePropsType = {
  image?: BlokImageType;
  priority?: boolean;
  sizes: string;
};

// So a tall screenshot still fits on most screens
const MAX_HEIGHT = 720;

/** An image in its own proportions, never larger than its file. */
const ArticlePicture = ({ image, priority, sizes }: ArticlePicturePropsType) => {
  if (!image?.filename) return null;

  const { filename } = image;
  const size = getImageSize(filename);

  return (
    <div
      className='relative overflow-hidden rounded-button border border-lilac'
      style={
        size
          ? {
              aspectRatio: `${size.width} / ${size.height}`,
              maxWidth: Math.round(Math.min(size.width, (MAX_HEIGHT * size.width) / size.height))
            }
          : { aspectRatio: '3 / 2' }
      }
    >
      <Image
        alt={image.alt || ''}
        className='object-contain'
        placeholder='empty'
        priority={priority}
        sizes={sizes}
        src={filename}
      />
    </div>
  );
};

export default ArticlePicture;
