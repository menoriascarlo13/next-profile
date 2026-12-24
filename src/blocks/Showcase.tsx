/* eslint-disable react/prop-types */
import { storyblokEditable } from '@storyblok/react';
import { Autoplay } from 'swiper/modules';

import Carousel from '@/components/Carousel/Carousel';
import Image from '@/components/Image/Image';

// Swiper loops by moving slides, not copying them, so a short list leaves gaps on wide screens.
// Slides take up 200px each including spacing. 32 fill a 3840px screen, and leave the spares
// Swiper asks for (it logs a warning otherwise) on screens up to 1920px.
const MIN_SLIDES = 32;

const Showcase = ({ blok }: any) => {
  const icons = blok?.icons ?? [];
  const copies = icons.length > 0 ? Math.ceil(MIN_SLIDES / icons.length) : 0;
  const slides = Array.from({ length: copies }, (_, copy) => icons.map((icon: any) => ({ ...icon, copy }))).flat();

  return (
    <section {...storyblokEditable(blok)} className='py-5 md:py-28'>
      <div className='text-center px-5 lg:px-20'>
        {blok?.title && <p className='text-[20px]'>{blok.title}</p>}
        {blok?.description && <p className='text-[18px] opacity-30'>{blok.description}</p>}
      </div>
      {slides.length > 0 && (
        <div className='block overflow-hidden mt-[100px]'>
          <Carousel
            allowTouchMove={false}
            autoplay={{
              delay: 1
            }}
            centeredSlides
            className='w-full ease-linear-swiper swiper-slide-w-auto'
            loop
            modules={[Autoplay]}
            slidesPerView='auto'
            spaceBetween={100}
            speed={5000}
          >
            {slides.map(({ alt, copy, filename, id }: any) => (
              <Image
                key={`${copy}-${id}`}
                alt={copy === 0 ? alt : ''}
                className='my-0 mx-auto w-auto object-contain object-center'
                src={filename}
              />
            ))}
          </Carousel>
        </div>
      )}
    </section>
  );
};

export default Showcase;
