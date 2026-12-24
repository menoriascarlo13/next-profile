import { storyblokEditable } from '@storyblok/react';
import clsx from 'clsx';

import Image from '@/components/Image/Image';

// More steps than this don't fit next to each other on a phone, so they are listed under each other there
const MAX_IN_PHONE_ROW = 3;

const STEP = 'relative min-w-0';
const CIRCLE = 'relative flex aspect-square items-center justify-center rounded-full bg-white';

// Each step draws the line to the next one, from the middle of its circle, so any number of steps works
const LINE_ACROSS =
  "before:absolute before:left-1/2 before:top-1/2 before:h-1.5 before:w-[calc(100%+8px)] before:-translate-y-1/2 before:bg-ube-dark before:content-['']";
const LINE_DOWN =
  "max-md:before:absolute max-md:before:left-[33px] max-md:before:top-1/2 max-md:before:h-[calc(100%+24px)] max-md:before:w-1.5 max-md:before:bg-ube-dark max-md:before:content-['']";
const LINE_ACROSS_ON_DESKTOP =
  "md:before:absolute md:before:left-1/2 md:before:top-1/2 md:before:h-1.5 md:before:w-[calc(100%+8px)] md:before:-translate-y-1/2 md:before:bg-ube-dark md:before:content-['']";

const Experience = ({ blok, headingClassName, id }: any) => {
  const steps = (blok.steps ?? []).filter(({ image, title }: any) => title || image?.filename);
  const heading = blok.title && (
    <h2 {...storyblokEditable(blok)} className={headingClassName} id={steps.length > 0 ? undefined : id}>
      {blok.title}
    </h2>
  );

  // Launch 1: only a heading for the block after it
  if (steps.length === 0) return heading || null;

  const isLong = steps.length > MAX_IN_PHONE_ROW;

  return (
    <section {...storyblokEditable(blok)} id={id}>
      {heading}
      <ol className={clsx('flex gap-2', isLong && 'max-md:flex-col max-md:gap-6')}>
        {steps.map((step: any, index: number) => {
          const hasLine = index < steps.length - 1;

          return (
            <li
              key={step._uid}
              {...storyblokEditable(step)}
              className={clsx(
                STEP,
                'md:flex-1 md:text-center',
                isLong ? 'max-md:flex max-md:items-center max-md:gap-4' : 'flex-1 text-center',
                isLong && hasLine && LINE_DOWN
              )}
            >
              <div
                className={clsx(
                  'relative flex justify-center',
                  isLong && 'max-md:w-[72px] max-md:shrink-0',
                  hasLine && (isLong ? LINE_ACROSS_ON_DESKTOP : LINE_ACROSS)
                )}
              >
                <span className={clsx(CIRCLE, 'w-full max-w-[92px] md:max-w-[148px]')}>
                  {step.image?.filename && (
                    <span className='relative block h-1/2 w-[72%]'>
                      {/* The title next to it already says what the logo is */}
                      <Image
                        className='object-contain'
                        placeholder='empty'
                        sizes='(min-width: 768px) 106px, 66px'
                        src={step.image.filename}
                      />
                    </span>
                  )}
                </span>
              </div>
              <div className={clsx(!isLong && 'mt-3.5', 'md:mt-3.5')}>
                {step.title && (
                  <h3 className='mb-0 text-[min(18px,4.6vw)] leading-[1.25] md:mb-0 md:text-2xl md:leading-[1.25]'>
                    {step.title}
                  </h3>
                )}
                {step.note && (
                  <p className='text-[min(16px,4.1vw)] leading-[1.35] md:text-lg md:leading-[1.35]'>{step.note}</p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
};

export default Experience;
