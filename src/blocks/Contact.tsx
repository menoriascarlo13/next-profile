import { storyblokEditable } from '@storyblok/react';

import Image from '@/components/Image/Image';
import LinkButton from '@/components/LinkButton/LinkButton';
import getButtonUrl from '@/tools/getButtonUrl';
import getLinkUrl from '@/tools/getLinkUrl';

const Contact = ({ blok, hasHeading, headingClassName, id }: any) => {
  const socials = (blok.socials ?? []).filter(
    ({ icon, label, url }: any) => getLinkUrl(url) && (icon?.filename || label)
  );
  const buttons = (blok.button ?? []).filter(({ label, url }: any) => label && getButtonUrl(url));
  const hasLinks = socials.length > 0 || buttons.length > 0;

  if (!blok.title && !blok.description && !hasLinks) return null;

  // Without a heading block in front of it, the block's own title is the heading and every link is a button
  if (!hasHeading) {
    const urls = buttons.map(({ url }: any) => getButtonUrl(url));
    const otherSocials = socials.filter(({ url }: any) => !urls.includes(getLinkUrl(url)));

    return (
      <section {...storyblokEditable(blok)} id={id}>
        {blok.title && (
          <h2 className={headingClassName} data-enter='title'>
            {blok.title}
          </h2>
        )}
        {blok.description && (
          <p className='mb-8 max-w-[640px]' data-enter=''>
            {blok.description}
          </p>
        )}
        {hasLinks && (
          <div className='flex flex-col gap-3 md:flex-row md:flex-wrap' data-enter=''>
            {buttons.map(({ _uid, label, url }: any) => (
              <LinkButton key={_uid} href={getButtonUrl(url) as string} label={label} />
            ))}
            {otherSocials.map(({ _uid, label, url }: any) => (
              <LinkButton
                key={_uid}
                href={getLinkUrl(url) as string}
                label={label || getLinkUrl(url)}
                variant='secondary'
              />
            ))}
          </div>
        )}
      </section>
    );
  }

  return (
    <section
      {...storyblokEditable(blok)}
      className='flex flex-wrap items-end justify-between gap-x-16 gap-y-9 md:[&>*]:min-w-0'
      id={id}
    >
      <div className='max-w-[640px] flex-[1_1_100%] md:flex-[1_1_480px]' data-enter=''>
        {blok.title && <p className='mb-2.5 text-[22px] font-bold leading-[1.3] md:text-[26px]'>{blok.title}</p>}
        {blok.description && <p>{blok.description}</p>}
      </div>
      {hasLinks && (
        <div className='flex w-full flex-col gap-5 md:w-auto md:flex-row md:flex-wrap md:items-center' data-enter=''>
          {socials.length > 0 && (
            <ul className='flex flex-wrap gap-3.5'>
              {socials.map(({ _uid, icon, label, url }: any) => {
                const href = getLinkUrl(url);
                const newTab = /^https?:/i.test(href ?? '') ? { rel: 'noopener noreferrer', target: '_blank' } : {};

                return (
                  <li key={_uid}>
                    <a
                      aria-label={label || href}
                      className='flex h-[60px] min-w-[60px] items-center justify-center rounded-full bg-white text-ube'
                      href={href}
                      {...newTab}
                    >
                      {icon?.filename ? (
                        <span className='relative block h-8 w-8'>
                          <Image placeholder='empty' sizes='32px' src={icon.filename} />
                        </span>
                      ) : (
                        <span className='px-5'>{label}</span>
                      )}
                    </a>
                  </li>
                );
              })}
            </ul>
          )}
          {buttons.map(({ _uid, label, url }: any) => (
            <LinkButton key={_uid} href={getButtonUrl(url) as string} label={label} />
          ))}
        </div>
      )}
    </section>
  );
};

export default Contact;
