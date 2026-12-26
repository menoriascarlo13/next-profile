import clsx from 'clsx';

import Image from '@/components/Image/Image';
import getLogo from '@/configs/logos';
import getEditable from '@/tools/getEditable';
import { BlockPropsType } from '@/types/Blok';
import { ShowcaseBlok } from '@/types/storyblok/components';

const Showcase = ({ blok, headingClassName }: BlockPropsType<ShowcaseBlok>) => {
  const icons = (blok.icons ?? []).flatMap(({ alt, filename, id }) => (filename ? { alt, filename, id } : []));
  const tools = (blok.tools ?? []).filter(({ title }) => title);

  if (icons.length === 0) {
    if (!blok.title && !blok.description) return null;

    return (
      <section
        {...getEditable(blok)}
        className='flex flex-col gap-2 text-xl font-bold leading-[1.3] md:flex-row md:flex-wrap md:gap-x-[72px] md:gap-y-3 md:text-[28px]'
      >
        {blok.title && <p data-enter=''>{blok.title}</p>}
        {blok.description && <p data-enter=''>{blok.description}</p>}
      </section>
    );
  }

  return (
    <section {...getEditable(blok)}>
      {blok.title && (
        <h2 className={headingClassName} data-enter='title'>
          {blok.title}
        </h2>
      )}
      {blok.description && (
        <p className='mb-7 md:mb-10 md:text-xl' data-enter=''>
          {blok.description}
        </p>
      )}
      <ul className='grid grid-cols-3 gap-x-4 gap-y-8 md:grid-cols-4 md:gap-x-10 md:gap-y-11 lg:grid-cols-6'>
        {icons.map(({ alt, filename, id }) => {
          const { boxClassName = 'w-full', imageClassName } = getLogo(filename);

          return (
            <li key={id} className='flex flex-col items-center gap-3 text-center text-base font-semibold' data-enter=''>
              <span className='flex h-[52px] w-full max-w-[90px] items-center justify-center rounded bg-tile shadow-[0_0_0_7px_var(--tile)] md:h-[76px] md:max-w-[148px]'>
                <span className={clsx('relative block h-full max-w-[88px] md:max-w-[132px]', boxClassName)}>
                  {/* The name under it already says what the logo is */}
                  <Image
                    className={imageClassName}
                    placeholder='empty'
                    sizes='(min-width: 768px) 132px, 88px'
                    src={filename}
                  />
                </span>
              </span>
              {alt}
            </li>
          );
        })}
      </ul>
      {tools.length > 0 && (
        <>
          {blok.tools_title && (
            <h3 className='mb-[18px] mt-14 text-[26px] leading-[1.2] md:mb-[18px] md:text-[26px]' data-enter=''>
              {blok.tools_title}
            </h3>
          )}
          <ul className={clsx('flex flex-wrap gap-3', !blok.tools_title && 'mt-14')}>
            {tools.map(({ _uid, title }) => (
              <li key={_uid} className='rounded-button bg-label px-5 py-3 font-bold' data-enter=''>
                {title}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
};

export default Showcase;
