import { CardPropsType } from '@/types/CardType';

import Image from '../Image/Image';

const getAlt = ({ image, shortTitle, title }: Omit<CardPropsType, 'sizes'>) => {
  if (shortTitle) return title && title !== shortTitle ? title : '';

  return title ? '' : image?.alt || 'Certificate';
};

const Card = ({ image, shortTitle, sizes, title, url }: CardPropsType) => {
  const content = (
    <>
      <span className='relative mb-3 block aspect-[560/416] dim overflow-hidden rounded bg-white'>
        {/* Only a short title leaves something to add: the full name of the certificate */}
        <Image
          alt={getAlt({ image, shortTitle, title })}
          className='object-cover'
          placeholder='empty'
          sizes={sizes}
          src={image?.filename || undefined}
        />
      </span>
      {shortTitle || title}
    </>
  );
  const className = 'block break-words text-base font-bold leading-[1.3] md:text-[19px] md:leading-[1.3]';

  return url ? (
    <a className={`${className} hover:underline`} href={url} rel='noopener noreferrer' target='_blank'>
      {content}
    </a>
  ) : (
    <div className={className}>{content}</div>
  );
};

export default Card;
