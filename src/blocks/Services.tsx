import { storyblokEditable } from '@storyblok/react';

import Illustration from '@/components/Illustration/Illustration';

const Services = ({ blok, headingClassName, id }: any) => {
  const items = (blok.items ?? []).filter(({ image, title }: any) => title || image?.filename);

  if (!blok.title && items.length === 0) return null;

  return (
    <section {...storyblokEditable(blok)} id={id}>
      {blok.title && (
        <h2 className={headingClassName} data-enter='title'>
          {blok.title}
        </h2>
      )}
      <ul className='grid grid-cols-2 gap-x-3.5 gap-y-7 md:gap-x-6 md:gap-y-8 xl:grid-cols-4'>
        {items.map((item: any) => (
          <li key={item._uid} {...storyblokEditable(item)} className='min-w-0' data-enter='' data-replay=''>
            <Illustration
              animation={item.animation}
              className='mb-3 md:mb-[18px]'
              image={item.image}
              sizes='(min-width: 1280px) 278px, 46vw'
            />
            {item.title && (
              <h3 className='mb-1 text-lg leading-[1.2] md:mb-1 md:text-2xl md:leading-[1.2]'>{item.title}</h3>
            )}
            {item.description && (
              <p className='text-base leading-[1.4] md:text-lg md:leading-[1.4]'>{item.description}</p>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
};

export default Services;
