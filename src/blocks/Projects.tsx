import Illustration from '@/components/Illustration/Illustration';
import PageLink from '@/components/PageLink/PageLink';
import getEditable from '@/tools/getEditable';
import getLinkUrl from '@/tools/getLinkUrl';
import { BlockPropsType } from '@/types/Blok';
import { ProjectsBlok } from '@/types/storyblok/components';

// The padding makes the link 45px high without moving the text around it
const LINK = 'relative -my-[9px] inline-block py-[9px] underline hover:decoration-[3px]';

const ProjectLink = ({ href, label }: { href: string; label: string }) =>
  href.startsWith('/') ? (
    <PageLink className={LINK} href={href}>
      {label}
    </PageLink>
  ) : (
    <a className={LINK} href={href} rel='noopener noreferrer' target='_blank'>
      {label}
    </a>
  );

const Projects = ({ blok, headingClassName }: BlockPropsType<ProjectsBlok>) => {
  const items = (blok.items ?? []).filter(({ image, title }) => title || image?.filename);

  if (!blok.title && items.length === 0) return null;

  return (
    <section {...getEditable(blok)}>
      {blok.title && (
        <h2 className={headingClassName} data-enter='title'>
          {blok.title}
        </h2>
      )}
      <ul className='grid gap-x-7 gap-y-9 md:grid-cols-2 md:gap-y-12 xl:grid-cols-3'>
        {items.map((item) => {
          const href = getLinkUrl(item.url);

          return (
            <li key={item._uid} {...getEditable(item)} className='min-w-0' data-enter='' data-replay=''>
              <Illustration
                animation={item.animation}
                className='mb-4'
                image={item.image}
                sizes='(min-width: 1280px) 376px, (min-width: 768px) 46vw, 92vw'
              />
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
