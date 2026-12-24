import { storyblokEditable } from '@storyblok/react';
import Link from 'next/link';

import Image from '@/components/Image/Image';
import getLinkUrl from '@/tools/getLinkUrl';

// The padding makes the link 45px high without moving the text around it
const LINK = 'relative -my-[9px] inline-block py-[9px] underline hover:decoration-[3px]';

const ProjectLink = ({ href, label }: { href: string; label: string }) =>
  href.startsWith('/') ? (
    <Link className={LINK} href={href}>
      {label}
    </Link>
  ) : (
    <a className={LINK} href={href} rel='noopener noreferrer' target='_blank'>
      {label}
    </a>
  );

const Projects = ({ blok, headingClassName, id }: any) => {
  const items = (blok.items ?? []).filter(({ image, title }: any) => title || image?.filename);

  if (!blok.title && items.length === 0) return null;

  return (
    <section {...storyblokEditable(blok)} id={id}>
      {blok.title && <h2 className={headingClassName}>{blok.title}</h2>}
      <ul className='grid gap-x-7 gap-y-9 md:grid-cols-2 md:gap-y-12 xl:grid-cols-3'>
        {items.map((item: any) => {
          const href = getLinkUrl(item.url);

          return (
            <li key={item._uid} {...storyblokEditable(item)} className='min-w-0'>
              {item.image?.filename && (
                <div className='relative mb-4 aspect-[3/2] overflow-hidden rounded-button'>
                  <Image
                    alt={item.image.alt || ''}
                    className='object-cover'
                    placeholder='empty'
                    sizes='(min-width: 1280px) 376px, (min-width: 768px) 46vw, 92vw'
                    src={item.image.filename}
                  />
                </div>
              )}
              {item.title && (
                <h3 className='mb-0.5 text-2xl leading-[1.25] md:mb-0.5 md:text-2xl md:leading-[1.25]'>{item.title}</h3>
              )}
              {item.stack && <p className='text-mango'>{item.stack}</p>}
              {href && item.link_label && (
                <p className='text-mango'>
                  <ProjectLink href={href} label={item.link_label} />
                </p>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default Projects;
