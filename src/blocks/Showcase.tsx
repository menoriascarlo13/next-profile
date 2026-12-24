import { storyblokEditable } from '@storyblok/react';
import clsx from 'clsx';

import Image from '@/components/Image/Image';
import getLogo from '@/configs/logos';

const Showcase = ({ blok, id: anchor }: any) => {
  const icons = (blok.icons ?? []).filter(({ filename }: any) => filename);

  if (icons.length === 0) {
    if (!blok.title && !blok.description) return null;

    return (
      <section
        {...storyblokEditable(blok)}
        className='flex flex-col gap-2 text-xl font-bold leading-[1.3] md:flex-row md:flex-wrap md:gap-x-[72px] md:gap-y-3 md:text-[28px]'
      >
        {blok.title && <p>{blok.title}</p>}
        {blok.description && <p>{blok.description}</p>}
      </section>
    );
  }

  return (
    <section {...storyblokEditable(blok)} id={anchor}>
      {blok.title && (
        <h2 className='mb-3.5 max-w-[20ch] text-balance text-[clamp(40px,5vw,64px)] leading-[1.05]'>{blok.title}</h2>
      )}
      {blok.description && <p className='md:text-xl'>{blok.description}</p>}
      <ul className='mt-11 grid grid-cols-3 gap-x-4 gap-y-9 first:mt-0 md:mt-16 md:grid-cols-6 lg:gap-x-6 lg:gap-y-14 xl:gap-x-10'>
        {icons.map(({ alt, filename, id }: any) => {
          const { boxClassName = 'w-full', imageClassName } = getLogo(filename);

          return (
            <li key={id} className='flex h-14 items-center justify-center lg:h-[84px]'>
              <div className={clsx('relative h-full max-w-[92px] lg:max-w-[150px]', boxClassName)}>
                <Image
                  alt={alt || ''}
                  className={imageClassName}
                  placeholder='empty'
                  sizes='(min-width: 1024px) 150px, 92px'
                  src={filename}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default Showcase;
