import { CardPropsType } from '@/types/CardType';

import Image from '../Image/Image';

const Card = ({ image, sizes, title, url }: CardPropsType) => {
  const content = (
    <>
      <span className='relative mb-3 block aspect-[560/416] overflow-hidden rounded bg-white'>
        {/* The title next to it already names the certificate */}
        <Image
          alt={title ? '' : image?.alt || 'Certificate'}
          className='object-cover'
          placeholder='empty'
          sizes={sizes}
          src={image?.filename}
        />
      </span>
      {title}
    </>
  );
  const className = 'block break-words text-base font-bold leading-[1.3] md:text-lg md:leading-[1.3]';

  return url ? (
    <a className={`${className} hover:underline`} href={url} rel='noopener noreferrer' target='_blank'>
      {content}
    </a>
  ) : (
    <div className={className}>{content}</div>
  );
};

export default Card;
