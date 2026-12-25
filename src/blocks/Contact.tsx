import Image from '@/components/Image/Image';
import LinkButton from '@/components/LinkButton/LinkButton';
import getButtons from '@/tools/getButtons';
import { getContactLinks, getSocials } from '@/tools/getContactLinks';
import getEditable from '@/tools/getEditable';
import { BlockPropsType } from '@/types/Blok';
import { ContactBlok } from '@/types/storyblok/components';

const Contact = ({ block: blok, hasHeading, headingClassName }: BlockPropsType<ContactBlok>) => {
  const socials = getSocials(blok.socials);
  const buttons = getButtons(blok.button);
  const hasLinks = socials.length > 0 || buttons.length > 0;

  if (!blok.title && !blok.description && !hasLinks) return null;

  // Without a heading block in front of it, the block's own title is the heading and every link is a button
  if (!hasHeading) {
    return (
      <section {...getEditable(blok)}>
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
            {getContactLinks(blok).map(({ _uid, href, label, variant }) => (
              <LinkButton key={_uid} href={href} label={label} variant={variant} />
            ))}
          </div>
        )}
      </section>
    );
  }

  return (
    <section
      {...getEditable(blok)}
      className='flex flex-wrap items-end justify-between gap-x-16 gap-y-9 md:[&>*]:min-w-0'
    >
      <div className='max-w-[640px] flex-[1_1_100%] md:flex-[1_1_480px]' data-enter=''>
        {blok.title && <p className='mb-2.5 text-[22px] font-bold leading-[1.3] md:text-[26px]'>{blok.title}</p>}
        {blok.description && <p>{blok.description}</p>}
      </div>
      {hasLinks && (
        <div className='flex w-full flex-col gap-5 md:w-auto md:flex-row md:flex-wrap md:items-center' data-enter=''>
          {socials.length > 0 && (
            <ul className='flex flex-wrap gap-3.5'>
              {socials.map(({ _uid, href, icon, label }) => {
                const newTab = /^https?:/i.test(href) ? { rel: 'noopener noreferrer', target: '_blank' } : {};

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
          {buttons.map(({ _uid, href, label }) => (
            <LinkButton key={_uid} href={href} label={label} />
          ))}
        </div>
      )}
    </section>
  );
};

export default Contact;
