import clsx from 'clsx';

import Image from '@/components/Image/Image';
import getEditable from '@/tools/getEditable';
import getTiming from '@/tools/getTiming';
import { BlockPropsType } from '@/types/Blok';
import { ExperienceBlok } from '@/types/storyblok/components';

// More steps than this don't fit next to each other on a phone, so they are listed under each other there
const MAX_IN_PHONE_ROW = 3;

const STEP = 'relative min-w-0';
const CIRCLE = 'relative flex aspect-square items-center justify-center rounded-full bg-white';

// Next to each other, one line runs from the middle of the first circle to the middle of the last, 8px being the gap
const LINE_ACROSS = 'grow absolute left-1/2 top-1/2 -mt-[3px] h-1.5 bg-ube-dark';
// Under each other steps differ in height, so each draws the line to the next one
const LINE_DOWN = 'grow-down absolute left-[33px] top-1/2 h-[calc(100%+24px)] w-1.5 bg-ube-dark md:hidden';

const LINE_DELAY = 0.3;
const FIRST_CIRCLE = 0.1;
const LAST_CIRCLE = 0.85;

// The line starts fast and slows down, so it reaches the first circles sooner. With 3 steps: 0.1s, 0.4s and 0.85s.
const getCircleDelay = (index: number, total: number) =>
  total > 1 ? +(FIRST_CIRCLE + (LAST_CIRCLE - FIRST_CIRCLE) * (index / (total - 1)) ** 1.32).toFixed(2) : FIRST_CIRCLE;

const Experience = ({ blok, headingClassName, id }: BlockPropsType<ExperienceBlok>) => {
  const steps = (blok.steps ?? []).filter(({ image, title }) => title || image?.filename);
  const heading = blok.title && (
    <h2 {...getEditable(blok)} className={headingClassName} data-enter='title' id={steps.length > 0 ? undefined : id}>
      {blok.title}
    </h2>
  );

  // Launch 1: only a heading for the block after it
  if (steps.length === 0) return heading || null;

  const isLong = steps.length > MAX_IN_PHONE_ROW;

  return (
    <section {...getEditable(blok)} id={id}>
      {heading}
      <ol className={clsx('flex gap-2', isLong && 'max-md:flex-col max-md:gap-6')} data-anim=''>
        {steps.map((step, index) => {
          const delay = getCircleDelay(index, steps.length);
          const hasNext = index < steps.length - 1;

          return (
            <li
              key={step._uid}
              {...getEditable(step)}
              className={clsx(
                STEP,
                'md:flex-1 md:text-center',
                isLong ? 'max-md:flex max-md:items-center max-md:gap-4' : 'flex-1 text-center'
              )}
            >
              {isLong && hasNext && (
                <span
                  aria-hidden='true'
                  className={LINE_DOWN}
                  // From one circle to the next, a moment after each has started to appear
                  style={getTiming({
                    delay: delay + 0.2,
                    duration: +(getCircleDelay(index + 1, steps.length) - delay).toFixed(2)
                  })}
                />
              )}
              <div className={clsx('relative flex justify-center', isLong && 'max-md:w-[72px] max-md:shrink-0')}>
                {index === 0 && hasNext && (
                  <span
                    aria-hidden='true'
                    className={clsx(LINE_ACROSS, isLong && 'max-md:hidden')}
                    style={{
                      ...getTiming({ delay: LINE_DELAY, duration: 1 }),
                      width: `calc((100% + 8px) * ${steps.length - 1})`
                    }}
                  />
                )}
                <span className={clsx(CIRCLE, 'pop w-full max-w-[92px] md:max-w-[148px]')} style={getTiming({ delay })}>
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
