import { Fragment } from 'react';

import { BRAND_NAME } from '@/configs/const';
import { DEFAULT_LANGUAGE } from '@/configs/languages';
import useLanguage from '@/hooks/useLanguage';
import useTexts from '@/hooks/useTexts';
import getButtons from '@/tools/getButtons';
import getEditable from '@/tools/getEditable';
import getTiming from '@/tools/getTiming';
import getTitleWords from '@/tools/getTitleWords';
import { BlockPropsType } from '@/types/Blok';
import { HeroBlok } from '@/types/storyblok/components';

import Image from '../Image/Image';
import LinkButton from '../LinkButton/LinkButton';

// Keeps a slash on the same line as the word before it
const keepSlash = (title: string) => title.replace(/\s+\//g, '\u00a0/');

const Hero = ({ block: blok }: BlockPropsType<HeroBlok>) => {
  const { intro, name, profile_image: profileImage, title } = blok;
  const language = useLanguage();
  const { photo } = useTexts();
  // Storyblok holds the text of the photo in English only
  const photoAlt = language === DEFAULT_LANGUAGE ? profileImage?.alt || BRAND_NAME : photo;
  const links = getButtons(blok.links);
  // A title such as "I'm Carlo, a frontend engineer" already says the name
  const showName = name && !title?.toLowerCase().includes(name.trim().toLowerCase());

  if (!intro && !name && !title && !profileImage?.filename && links.length === 0) return null;

  return (
    <section
      className='flex flex-col gap-6 md:flex-row-reverse md:items-center md:justify-between md:gap-16'
      {...getEditable(blok)}
    >
      {profileImage?.filename && (
        <div className='relative h-[212px] w-[180px] shrink-0 overflow-hidden rounded-[20px] md:h-[340px] md:w-[280px] md:rounded-[28px]'>
          {/* The photo is square and fills the height of its frame, so it is drawn as wide as the frame is high */}
          <Image
            alt={photoAlt}
            className='object-cover object-[50%_30%]'
            priority
            sizes='(min-width: 768px) 340px, 212px'
            src={profileImage.filename}
          />
          {/* Out of sight, above the photo, except while it slides off */}
          <span aria-hidden='true' className='cover absolute inset-0 -translate-y-[101%] bg-mango' />
        </div>
      )}
      <div className='min-w-0 flex-1'>
        {showName && (
          <p className='mb-2 font-heading text-4xl font-extrabold leading-none text-mango md:mb-4 md:text-[52px]'>
            {name}
          </p>
        )}
        {title && (
          <h1 className='mb-0 text-balance [overflow-wrap:anywhere] text-[clamp(52px,8.4vw,108px)] leading-[0.95] tracking-[-0.01em] md:mb-0 md:text-[clamp(52px,8.4vw,108px)]'>
            {/* Each word rises from behind its own edge, so the lines can break anywhere. A word wider than the screen,
                as in Swedish, breaks too */}
            {getTitleWords(keepSlash(title)).map(({ line, text }, index) => (
              // eslint-disable-next-line react/no-array-index-key -- a title can repeat a word
              <Fragment key={index}>
                {index > 0 && ' '}
                <span className='rise-edge inline-block'>
                  <span className='rise inline-block' style={getTiming({ delay: line * 0.1 })}>
                    {text}
                  </span>
                </span>
              </Fragment>
            ))}
          </h1>
        )}
        {intro && <p className='mt-4 text-xl leading-[1.4] md:mt-7 md:text-[26px] md:leading-[1.4]'>{intro}</p>}
        {links.length > 0 && (
          <div className='mt-6 flex flex-col gap-3 md:mt-8 md:flex-row md:flex-wrap'>
            {links.map(({ _uid, href, label }, index) => (
              <LinkButton key={_uid} href={href} label={label} variant={index === 0 ? 'primary' : 'secondary'} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default Hero;
