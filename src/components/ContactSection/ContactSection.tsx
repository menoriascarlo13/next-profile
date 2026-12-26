import clsx from 'clsx';

import Contact from '@/blocks/Contact';
import { getSection } from '@/configs/sections';
import useTexts from '@/hooks/useTexts';
import type { ContactBlok } from '@/types/storyblok/components';

/** The homepage's contact block, at the end of the blog and its articles. */
const ContactSection = ({ blok }: { blok: ContactBlok }) => {
  const { className, headingClassName } = getSection(blok);
  const { links } = useTexts().menu;

  return (
    <section aria-label={links.contact} id='contact'>
      <div className={clsx('section-frame empty:hidden', className)}>
        <Contact blok={blok} headingClassName={headingClassName} />
      </div>
    </section>
  );
};

export default ContactSection;
