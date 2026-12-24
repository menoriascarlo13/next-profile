import { storyblokEditable } from '@storyblok/react';
import clsx from 'clsx';

import { BRAND_NAME } from '@/configs/const';
import { HeroPropType } from '@/types/Hero';

import Image from '../Image/Image';

// Keeps a slash on the same line as the word before it
const keepSlash = (title: string) => title.replace(/\s+\//g, '\u00a0/');

const Hero = ({ blok, className }: HeroPropType) => {
  const { name, profile_image: profileImage, title } = blok;

  if (!name && !title && !profileImage?.filename) return null;

  return (
    <section
      className={clsx(
        className,
        'flex flex-col gap-6 md:flex-row-reverse md:items-center md:justify-between md:gap-16'
      )}
      {...storyblokEditable(blok)}
    >
      {profileImage?.filename && (
        <div className='relative h-[212px] w-[180px] shrink-0 overflow-hidden rounded-[20px] md:h-[340px] md:w-[280px] md:rounded-[28px]'>
          {/* The photo is square and fills the height of its frame, so it is drawn as wide as the frame is high */}
          <Image
            alt={profileImage.alt || BRAND_NAME}
            className='object-cover object-[50%_30%]'
            priority
            sizes='(min-width: 768px) 340px, 212px'
            src={profileImage.filename}
          />
        </div>
      )}
      <div className='min-w-0 flex-1'>
        {name && (
          <p className='mb-2 font-heading text-4xl font-extrabold leading-none text-mango md:mb-4 md:text-[52px]'>
            {name}
          </p>
        )}
        {title && (
          <h1 className='mb-0 text-[min(72px,18.4vw)] leading-[1.08] tracking-[-0.01em] md:text-[clamp(56px,10vw,132px)]'>
            {keepSlash(title)}
          </h1>
        )}
      </div>
    </section>
  );
};

export default Hero;
